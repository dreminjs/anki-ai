import { Injectable } from '@nestjs/common';
import type {
  TListDailyQuestionsQueryDto,
  TListUserAnswersQueryDto,
} from 'types';
import {
  AnswerReviewStatus,
  LevelEventType,
} from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { buildCursorPage } from '../../helpers/cursor-pagination.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProgressService } from '../progress/progress.service.js';

const MIN_WORDS_FOR_POINTS = 15;
const MAX_WRITTEN_POINTS_PER_DAY = 2;
const DEFAULT_PAGE_LIMIT = 20;
const MAX_PAGE_LIMIT = 50;

export interface ThreeLayerFeedback {
  summary: string;
  corrections: Array<{ before: string; after: string; note: string }>;
  nativeRewrite: string;
  praisedPhrases: string[];
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

@Injectable()
export class QuestionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly progressService: ProgressService,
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
    const trimmed = answer.trim();
    const question = await this.prisma.dailyQuestion.findFirst({
      where: isUuid(questionIdOrSlug)
        ? { id: questionIdOrSlug }
        : { slug: questionIdOrSlug },
    });

    if (!question) {
      throw new NotFoundError('DailyQuestion');
    }

    const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

    const record = await this.prisma.dailyQuestionAnswer.create({
      data: {
        userId,
        questionId: question.id,
        answer: trimmed,
        wordCount,
        status: AnswerReviewStatus.PENDING,
      },
    });

    // Award level points asynchronously (max 2/day, >= 15 words)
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

    // Background 3-layer review (non-blocking for user)
    void this.buildBackgroundFeedback(record.id, trimmed, wordCount);

    return record;
  }

  private async buildBackgroundFeedback(
    answerId: string,
    answer: string,
    wordCount: number,
  ): Promise<void> {
    try {
      const corrections: ThreeLayerFeedback['corrections'] = [];

      if (/\bi\b/.test(answer)) {
        corrections.push({
          before: 'i',
          after: 'I',
          note: 'Местоимение «I» в английском всегда пишется с заглавной буквы.',
        });
      }

      const praisedPhrases: string[] = [];
      for (const phrase of [
        'go hand in hand',
        'figure out',
        'peer pressure',
        'overwhelmed',
        'procrastinate',
        'momentum',
        'because',
        'actually',
      ]) {
        if (answer.toLowerCase().includes(phrase)) {
          praisedPhrases.push(phrase);
        }
      }

      const normalizedSentence =
        answer.length > 0
          ? answer.charAt(0).toUpperCase() +
            answer.slice(1).replace(/\bi\b/g, 'I')
          : answer;

      const feedback: ThreeLayerFeedback = {
        summary:
          wordCount >= MIN_WORDS_FOR_POINTS
            ? 'Хороший развёрнутый ответ — мысль понятна и звучит естественно.'
            : 'Неплохое начало! Попробуй добавить ещё пару деталей (15+ слов для бонусных очков).',
        corrections,
        nativeRewrite: normalizedSentence,
        praisedPhrases,
      };

      await this.prisma.dailyQuestionAnswer.update({
        where: { id: answerId },
        data: {
          status: AnswerReviewStatus.READY,
          feedback: feedback as unknown as object,
        },
      });
    } catch {
      await this.prisma.dailyQuestionAnswer.update({
        where: { id: answerId },
        data: { status: AnswerReviewStatus.FAILED },
      });
    }
  }
}
