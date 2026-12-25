import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { AI_PATTERNS, type TEvaluateLevelDto } from 'contracts';
import { firstValueFrom, timeout } from 'rxjs';
import type {
  TLevelEvaluation,
  TListDailyQuestionsQueryDto,
  TListUserAnswersQueryDto,
} from 'types';
import {
  AnswerReviewStatus,
  LevelEventType,
} from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { buildCursorPage } from '../../helpers/cursor-pagination.js';
import { isUuid } from '../../helpers/is-uuid.js';
import { AI_SERVICE } from '../app/app-microservices.js';
import { enforceAiWritingTokenomics } from '../infra/redis/ai-rate-limit.helper.js';
import { RedisService } from '../infra/redis/redis.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProgressService } from '../progress/progress.service.js';

const MIN_WORDS_FOR_POINTS = 15;
const MAX_WRITTEN_POINTS_PER_DAY = 2;
const DEFAULT_PAGE_LIMIT = 20;
const MAX_PAGE_LIMIT = 50;
const AI_REVIEW_TIMEOUT_MS = 25_000;
const TARGET_LANG_FEEDBACK_LEVELS = new Set(['B2', 'C1', 'C2']);

export interface ThreeLayerFeedback {
  summary: string;
  corrections: Array<{ before: string; after: string; note: string }>;
  nativeRewrite: string;
  praisedPhrases: string[];
}

@Injectable()
export class QuestionsService {
  private readonly logger = new Logger(QuestionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly progressService: ProgressService,
    private readonly redisService: RedisService,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
  ) {}

  async listDailyQuestions(query: TListDailyQuestionsQueryDto = {}) {
    const normalizedLang = query.languageCode?.trim().toLowerCase();
    const limit = Math.min(
      Math.max(query.limit ?? DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT,
    );
    const validCursor =
      query.cursor && isUuid(query.cursor) ? query.cursor : undefined;

    const rows = await this.prisma.dailyQuestion.findMany({
      where: normalizedLang ? { languageCode: normalizedLang } : undefined,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: limit + 1,
      ...(validCursor
        ? {
            cursor: { id: validCursor },
            skip: 1,
          }
        : {}),
    });

    const page = buildCursorPage(rows, limit, (row) => row.id);

    return {
      items: page.items.map((row) => ({
        id: row.slug,
        dbId: row.id,
        question: row.question,
        level: row.level,
        languageCode: row.languageCode,
        starterHint: row.starterHint,
      })),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    };
  }

  async listUserAnswers(
    userId: string,
    query: TListUserAnswersQueryDto = {},
  ) {
    const limit = Math.min(
      Math.max(query.limit ?? DEFAULT_PAGE_LIMIT, 1),
      MAX_PAGE_LIMIT,
    );
    const validCursor =
      query.cursor && isUuid(query.cursor) ? query.cursor : undefined;

    const rows = await this.prisma.dailyQuestionAnswer.findMany({
      where: { userId },
      include: {
        question: {
          select: { slug: true, question: true, level: true },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      ...(validCursor
        ? {
            cursor: { id: validCursor },
            skip: 1,
          }
        : {}),
    });

    const page = buildCursorPage(rows, limit, (row) => row.id);

    return {
      items: page.items.map((row) => ({
        id: row.id,
        questionId: row.question.slug,
        questionText: row.question.question,
        level: row.question.level,
        answer: row.answer,
        wordCount: row.wordCount,
        status: row.status,
        feedback: row.feedback as ThreeLayerFeedback | null,
        createdAt: row.createdAt.toISOString(),
      })),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    };
  }

  async submitAnswer(userId: string, questionIdOrSlug: string, answer: string) {
    const trimmed = await enforceAiWritingTokenomics(
      this.redisService,
      userId,
      answer,
      'daily-question',
    );
    const question = await this.prisma.dailyQuestion.findFirst({
      where: isUuid(questionIdOrSlug)
        ? { id: questionIdOrSlug }
        : { slug: questionIdOrSlug },
    });

    if (!question) {
      throw new NotFoundError('DailyQuestion');
    }

    const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

    const { status, feedback } = await this.evaluateAnswerWithAi(
      trimmed,
      question.question,
      question.level,
    );

    const record = await this.prisma.dailyQuestionAnswer.create({
      data: {
        userId,
        questionId: question.id,
        answer: trimmed,
        wordCount,
        status,
        ...(feedback ? { feedback: feedback as unknown as object } : {}),
      },
    });

    // Award level points (max 2/day, >= 15 words)
    if (wordCount >= MIN_WORDS_FOR_POINTS) {
      const startOfDay = new Date();
      startOfDay.setUTCHours(0, 0, 0, 0);

      const awardedToday = await this.prisma.levelEvent.count({
        where: {
          userLanguage: { userId },
          type: LevelEventType.WRITTEN_ANSWER,
          createdAt: { gte: startOfDay },
        },
      });

      if (awardedToday < MAX_WRITTEN_POINTS_PER_DAY) {
        await this.progressService.recordLevelEvent({
          userId,
          type: LevelEventType.WRITTEN_ANSWER,
          points: 4,
          referenceId: record.id,
        });
      }
    }

    // Background calibration signal (does not require writing to finish)
    await this.progressService.registerPracticeSignal(userId);

    return {
      id: record.id,
      questionId: question.slug,
      questionText: question.question,
      level: question.level,
      answer: record.answer,
      wordCount: record.wordCount,
      status: record.status,
      feedback: (record.feedback as ThreeLayerFeedback | null) ?? null,
      createdAt: record.createdAt.toISOString(),
    };
  }

  private async evaluateAnswerWithAi(
    answer: string,
    questionText: string,
    level: string,
  ): Promise<{
    status: AnswerReviewStatus;
    feedback: ThreeLayerFeedback | null;
  }> {
    try {
      const feedbackLanguage = TARGET_LANG_FEEDBACK_LEVELS.has(
        level.toUpperCase(),
      )
        ? 'English'
        : 'Russian';

      const payload: TEvaluateLevelDto = {
        userText: answer,
        question: questionText,
        nativeLanguage: feedbackLanguage,
        currentLevel: level as TEvaluateLevelDto['currentLevel'],
      };

      const evalResult = await firstValueFrom(
        this.aiClient
          .send<TLevelEvaluation, TEvaluateLevelDto>(
            AI_PATTERNS.EVALUATE_LEVEL,
            payload,
          )
          .pipe(timeout(AI_REVIEW_TIMEOUT_MS)),
      );

      const feedback: ThreeLayerFeedback = {
        summary: evalResult.praise,
        corrections: evalResult.corrections.map((c) => ({
          before: c.original,
          after: c.improved,
          note: c.reason,
        })),
        nativeRewrite: evalResult.nativeRewrite,
        praisedPhrases: [],
      };

      return { status: AnswerReviewStatus.READY, feedback };
    } catch (error) {
      this.logger.warn(
        `AI answer review failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return { status: AnswerReviewStatus.FAILED, feedback: null };
    }
  }
}
