import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Transactional, TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { AI_PATTERNS, type TEvaluateLevelDto } from 'contracts';
import { firstValueFrom, timeout } from 'rxjs';
import type {
  TLevelEvaluation,
  TListTextsQueryDto,
  TSetTextReactionResponseDto,
} from 'types';
import {
  CefrLevel,
  LevelEventType,
  TextJobStatus,
  TextProgressStatus,
  TextReactionType,
} from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { buildCursorPage } from '../../helpers/cursor-pagination.js';
import { AI_SERVICE } from '../app/app-microservices.js';
import { REDIS_KEYS } from '../infra/redis/redis.keys.js';
import { enforceAiWritingTokenomics } from '../infra/redis/ai-rate-limit.helper.js';
import { RedisService } from '../infra/redis/redis.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProgressService } from '../progress/progress.service.js';
import { ReviewService } from '../srs/review.service.js';
import {
  createEmptyReactionCounts,
  toPublicText,
  type PublicText,
  type TextReactionCounts,
} from './texts.mapper.js';

const QUIZ_PASS_THRESHOLD = 0.75;
const QUIZ_COOLDOWN_MS = 45_000;
const FAILED_ATTEMPTS_BEFORE_COOLDOWN = 2;

const textDetailInclude = {
  words: true,
  quizQuestions: {
    orderBy: { position: 'asc' as const },
  },
};

const POSITIVE_REACTIONS: readonly TextReactionType[] = [
  TextReactionType.LOVE,
  TextReactionType.USEFUL,
];

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

@Injectable()
export class TextsService {
  private readonly logger = new Logger(TextsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly txHost: TransactionHost<
      TransactionalAdapterPrisma<PrismaService>
    >,
    private readonly redisService: RedisService,
    private readonly reviewService: ReviewService,
    private readonly progressService: ProgressService,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
  ) {}

  async listTexts(userId: string, filters: TListTextsQueryDto) {
    const languageCode = filters.languageCode.trim().toLowerCase();
    const limit = Math.min(Math.max(filters.limit ?? 20, 1), 50);
    const validCursor =
      filters.cursor && isUuid(filters.cursor) ? filters.cursor : undefined;

    const rows = await this.prisma.text.findMany({
      where: {
        languageCode,
        ...(filters.level ? { level: filters.level } : {}),
        ...(filters.favoriteOnly
          ? { progresses: { some: { userId, isFavorite: true } } }
          : {}),
      },
      include: {
        words: { select: { word: true, lemma: true } },
        progresses: {
          where: { userId },
          take: 1,
        },
      },
      orderBy: [{ isDaily: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      ...(validCursor
        ? {
            cursor: { id: validCursor },
            skip: 1,
          }
        : {}),
    });

    const page = buildCursorPage(rows, limit, (row) => row.id);

    const reactionCountsMap = await this.getReactionCountsByTextIds(
      page.items.map((text) => text.id),
    );

    const items: PublicText[] = page.items.map((text) =>
      toPublicText(text, reactionCountsMap.get(text.id)),
    );

    return {
      items,
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    };
  }

  async countPassedTexts(
    userId: string,
    languageCode?: string,
  ): Promise<number> {
    const normalizedLang = languageCode?.trim().toLowerCase();
    return this.prisma.textProgress.count({
      where: {
        userId,
        status: TextProgressStatus.PASSED,
        ...(normalizedLang ? { text: { languageCode: normalizedLang } } : {}),
      },
    });
  }

  async getDailyText(userId: string, languageCode?: string) {
    const normalizedLang = languageCode?.trim().toLowerCase();
    const daily = await this.prisma.text.findFirst({
      where: {
        isDaily: true,
        ...(normalizedLang ? { languageCode: normalizedLang } : {}),
      },
      include: {
        words: { select: { word: true } },
        progresses: {
          where: { userId },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (!daily) {
      return null;
    }

    const reactionCountsMap = await this.getReactionCountsByTextIds([daily.id]);
    return toPublicText(daily, reactionCountsMap.get(daily.id));
  }

  async getTextByIdOrSlug(userId: string, idOrSlug: string) {
    const text = await this.prisma.text.findFirst({
      where: isUuid(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
      include: {
        ...textDetailInclude,
        progresses: {
          where: { userId },
          take: 1,
        },
      },
    });

    if (!text) {
      throw new NotFoundError('Text');
    }

    const glossary: Record<
      string,
      {
        word: string;
        lemma: string;
        translation: string;
        partOfSpeech: string;
        explanation: string;
        example: string;
      }
    > = {};

    for (const item of text.words) {
      glossary[item.word.trim().toLowerCase()] = {
        word: item.word,
        lemma: item.lemma,
        translation: item.translation,
        partOfSpeech: item.partOfSpeech,
        explanation: item.explanation,
        example: item.example,
      };
    }

    const progress = text.progresses[0] ?? null;
    const reactionCountsMap = await this.getReactionCountsByTextIds([text.id]);
    void this.recordView(userId, text.id);

    return {
      id: text.slug,
      dbId: text.id,
      title: text.title,
      teaser: text.teaser,
      topic: text.topic,
      languageCode: text.languageCode,
      level: text.level,
      readingMinutes: text.readingMinutes,
      coverUrl: text.coverUrl,
      isDaily: text.isDaily,
      viewsCount: text.viewsCount,
      unknownWords: text.words.map((item) => item.word),
      paragraphs: text.paragraphs,
      glossary,
      quiz: text.quizQuestions.map((question) => ({
        id: question.id,
        question: question.question,
        options: question.options,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
      })),
      openPrompt: {
        question: text.openQuestion ?? 'Summarize the story in your own words.',
        targetWords: text.openTargetWords,
        minWords: text.openMinWords,
      },
      isFavorite: Boolean(progress?.isFavorite),
      reaction: progress?.reaction ?? null,
      reactionCounts:
        reactionCountsMap.get(text.id) ?? createEmptyReactionCounts(),
      progress,
    };
  }

  async getViewHistory(
    userId: string,
    query?: { languageCode?: string; limit?: number },
  ): Promise<PublicText[]> {
    const normalizedLang = query?.languageCode?.trim().toLowerCase();
    const limit = Math.min(Math.max(query?.limit ?? 20, 1), 50);

    const rows = await this.prisma.textProgress.findMany({
      where: {
        userId,
        lastViewedAt: { not: null },
        ...(normalizedLang ? { text: { languageCode: normalizedLang } } : {}),
      },
      orderBy: { lastViewedAt: 'desc' },
      take: limit,
      include: {
        text: {
          include: {
            words: { select: { word: true } },
            progresses: {
              where: { userId },
              take: 1,
            },
          },
        },
      },
    });

    const reactionCountsMap = await this.getReactionCountsByTextIds(
      rows.map((row) => row.text.id),
    );

    return rows.map((row) =>
      toPublicText(row.text, reactionCountsMap.get(row.text.id)),
    );
  }

  /**
   * Records a unique story view per user per 24h using atomic Redis `SET ... EX NX`.
   * Updates `Text.viewsCount` and `TextProgress.lastViewedAt` without blocking the response.
   */
  private async recordView(userId: string, textId: string): Promise<void> {
    const now = new Date();
    let shouldIncrement = false;

    try {
      shouldIncrement = await this.redisService.setIfAbsentTyped(
        REDIS_KEYS.textView,
        { userId, textId },
        { viewedAt: now.toISOString() },
      );
    } catch (error) {
      this.logger.warn(
        `Redis view deduplication failed for text ${textId}; skipping counter increment`,
        error,
      );
      return;
    }

    if (!shouldIncrement) {
      return;
    }

    try {
      await this.persistView(userId, textId, now);
    } catch (error) {
      this.logger.warn(`Failed to persist view for text ${textId}`, error);
    }
  }

  @Transactional()
  private async persistView(
    userId: string,
    textId: string,
    viewedAt: Date,
  ): Promise<void> {
    await this.incrementTextViewsCount(textId);
    await this.upsertTextLastViewedAt(userId, textId, viewedAt);
  }

  private async incrementTextViewsCount(textId: string): Promise<void> {
    await this.txHost.tx.text.update({
      where: { id: textId },
      data: { viewsCount: { increment: 1 } },
    });
  }

  private async upsertTextLastViewedAt(
    userId: string,
    textId: string,
    viewedAt: Date,
  ): Promise<void> {
    await this.txHost.tx.textProgress.upsert({
      where: { userId_textId: { userId, textId } },
      create: {
        userId,
        textId,
        status: TextProgressStatus.UNREAD,
        lastViewedAt: viewedAt,
      },
      update: {
        lastViewedAt: viewedAt,
      },
    });
  }

  async toggleFavorite(
    userId: string,
    idOrSlug: string,
    isFavorite?: boolean,
  ) {
    const text = await this.prisma.text.findFirst({
      where: isUuid(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
      select: { id: true, slug: true },
    });

    if (!text) {
      throw new NotFoundError('Text');
    }

    const existing = await this.prisma.textProgress.findUnique({
      where: { userId_textId: { userId, textId: text.id } },
      select: { isFavorite: true },
    });

    const nextFavorite =
      typeof isFavorite === 'boolean' ? isFavorite : !existing?.isFavorite;

    await this.prisma.textProgress.upsert({
      where: { userId_textId: { userId, textId: text.id } },
      create: {
        userId,
        textId: text.id,
        status: TextProgressStatus.UNREAD,
        isFavorite: nextFavorite,
      },
      update: {
        isFavorite: nextFavorite,
      },
    });

    return { id: text.slug, isFavorite: nextFavorite };
  }

  async setReaction(
    userId: string,
    idOrSlug: string,
    reaction: TextReactionType | null,
  ): Promise<TSetTextReactionResponseDto> {
    const text = await this.prisma.text.findFirst({
      where: isUuid(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
      select: { id: true, slug: true },
    });

    if (!text) {
      throw new NotFoundError('Text');
    }

    await this.prisma.textProgress.upsert({
      where: { userId_textId: { userId, textId: text.id } },
      create: {
        userId,
        textId: text.id,
        status: TextProgressStatus.UNREAD,
        reaction,
      },
      update: {
        reaction,
      },
    });

    const countsMap = await this.getReactionCountsByTextIds([text.id]);
    return {
      id: text.slug,
      reaction,
      reactionCounts: countsMap.get(text.id) ?? createEmptyReactionCounts(),
    };
  }

  /**
   * Returns top positively reacted stories (LOVE / USEFUL) so AI story
   * generation can mirror topics and tone that users enjoy.
   */
  async getPositiveFeedbackStories(params: {
    level?: CefrLevel;
    languageCode?: string;
    take?: number;
  }) {
    const normalizedLang = params.languageCode?.trim().toLowerCase();
    const groups = await this.prisma.textProgress.groupBy({
      by: ['textId'],
      where: {
        reaction: { in: [...POSITIVE_REACTIONS] },
        text: {
          ...(params.level ? { level: params.level } : {}),
          ...(normalizedLang ? { languageCode: normalizedLang } : {}),
        },
      },
      _count: { reaction: true },
      orderBy: { _count: { reaction: 'desc' } },
      take: params.take ?? 5,
    });

    if (groups.length === 0) return [];

    return this.prisma.text.findMany({
      where: { id: { in: groups.map((group) => group.textId) } },
      select: { slug: true, title: true, topic: true, level: true, teaser: true },
    });
  }

  private async getReactionCountsByTextIds(
    textIds: string[],
  ): Promise<Map<string, TextReactionCounts>> {
    const result = new Map<string, TextReactionCounts>();
    if (textIds.length === 0) return result;

    const grouped = await this.prisma.textProgress.groupBy({
      by: ['textId', 'reaction'],
      where: {
        textId: { in: textIds },
        reaction: { not: null },
      },
      _count: { reaction: true },
    });

    for (const row of grouped) {
      if (!row.reaction) continue;
      const counts = result.get(row.textId) ?? createEmptyReactionCounts();
      counts[row.reaction] = row._count.reaction;
      result.set(row.textId, counts);
    }

    return result;
  }

  async evaluateOpenAnswer(
    userId: string,
    idOrSlug: string,
    answer: string,
  ): Promise<TLevelEvaluation> {
    const trimmedAnswer = await enforceAiWritingTokenomics(
      this.redisService,
      userId,
      answer,
      'story-open-answer',
    );

    const text = await this.prisma.text.findFirst({
      where: isUuid(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
      select: {
        id: true,
        level: true,
        openQuestion: true,
        words: {
          select: { word: true },
          take: 12,
        },
      },
    });

    if (!text) {
      throw new NotFoundError('Text');
    }

    const userInfo = await this.prisma.userInfo.findUnique({
      where: { userId },
      select: {
        nativeLanguage: { select: { name: true } },
      },
    });

    const payload: TEvaluateLevelDto = {
      userText: trimmedAnswer,
      nativeLanguage: userInfo?.nativeLanguage?.name ?? 'Russian',
      question: text.openQuestion ?? undefined,
      targetWords: text.words.map((item) => item.word),
      currentLevel: text.level,
    };

    return firstValueFrom(
      this.aiClient
        .send<TLevelEvaluation, TEvaluateLevelDto>(
          AI_PATTERNS.EVALUATE_LEVEL,
          payload,
        )
        .pipe(timeout(25_000)),
    );
  }

  async submitQuiz(
    userId: string,
    idOrSlug: string,
    answers: Array<{ questionId: string; selectedIndex: number }>,
  ) {
    const text = await this.prisma.text.findFirst({
      where: isUuid(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
      include: textDetailInclude,
    });

    if (!text) {
      throw new NotFoundError('Text');
    }

    const existing = await this.prisma.textProgress.findUnique({
      where: {
        userId_textId: { userId, textId: text.id },
      },
    });

    const now = new Date();
    if (existing?.cooldownUntil && existing.cooldownUntil > now) {
      return {
        passed: false,
        onCooldown: true,
        cooldownUntil: existing.cooldownUntil.toISOString(),
        score: 0,
        correctCount: 0,
        totalCount: text.quizQuestions.length,
        wrongQuestionIds: [],
        boostedWordsCount: 0,
      };
    }

    const answerMap = new Map(
      answers.map((item) => [item.questionId, item.selectedIndex]),
    );

    const wrongQuestionIds: string[] = [];
    let correctCount = 0;

    for (const question of text.quizQuestions) {
      const selected = answerMap.get(question.id);
      if (selected === question.correctIndex) {
        correctCount += 1;
      } else {
        wrongQuestionIds.push(question.id);
      }
    }

    const totalCount = text.quizQuestions.length;
    const score = totalCount > 0 ? correctCount / totalCount : 1;
    const passed = score >= QUIZ_PASS_THRESHOLD;

    const failedAttempts = passed ? 0 : (existing?.failedAttempts ?? 0) + 1;
    const cooldownUntil =
      !passed && failedAttempts >= FAILED_ATTEMPTS_BEFORE_COOLDOWN
        ? new Date(now.getTime() + QUIZ_COOLDOWN_MS)
        : null;

    await this.prisma.textProgress.upsert({
      where: {
        userId_textId: { userId, textId: text.id },
      },
      create: {
        userId,
        textId: text.id,
        status: passed ? TextProgressStatus.PASSED : TextProgressStatus.UNREAD,
        bestScore: score,
        failedAttempts,
        cooldownUntil,
        passedAt: passed ? now : null,
      },
      update: {
        status:
          passed || existing?.status === TextProgressStatus.PASSED
            ? TextProgressStatus.PASSED
            : TextProgressStatus.UNREAD,
        bestScore: Math.max(existing?.bestScore ?? 0, score),
        failedAttempts,
        cooldownUntil,
        ...(passed && !existing?.passedAt ? { passedAt: now } : {}),
      },
    });

    const boostedWordsCount = passed
      ? await this.reviewService.boostWordsAfterQuiz(
          userId,
          text.words.map((item) => item.lemma),
        )
      : 0;

    if (passed) {
      const quizPoints = score >= 0.9 ? 3 : 2;
      await this.progressService.recordLevelEvent({
        userId,
        type: LevelEventType.QUIZ_PASSED,
        points: quizPoints,
        referenceId: text.id,
        contentLevel: text.level,
      });
    }

    await this.progressService.registerPracticeSignal(userId);

    return {
      passed,
      onCooldown: false,
      cooldownUntil: cooldownUntil?.toISOString() ?? null,
      score,
      correctCount,
      totalCount,
      wrongQuestionIds,
      boostedWordsCount,
    };
  }

  /**
   * Reuses an existing story already linked to the requested LexemeMeaning IDs
   * whenever possible (zero LLM cost). Only enqueues a background RMQ job when
   * no matching story exists in Postgres yet.
   */
  async requestStoryForMeanings(
    userId: string,
    params: {
      lexemeMeaningIds: string[];
      topic?: string;
      level?: CefrLevel;
    },
  ) {
    const meaningIds = Array.from(
      new Set(params.lexemeMeaningIds.filter(isUuid)),
    );

    if (meaningIds.length === 0) {
      throw new NotFoundError('LexemeMeaning');
    }

    const level: CefrLevel = params.level ?? CefrLevel.B1;
    const topic = params.topic?.trim() || 'Everyday Life';

    // 1. Cache lookup: any existing story covering these exact LexemeMeaning IDs
    const existingText = await this.prisma.text.findFirst({
      where: {
        level,
        words: {
          some: {
            lexemeMeaningId: { in: meaningIds },
          },
        },
      },
      include: {
        words: { select: { word: true, lexemeMeaningId: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existingText) {
      return {
        cached: true,
        status: TextJobStatus.READY,
        textId: existingText.slug,
        jobId: null,
      };
    }

    // 2. Load meaning words for the AI background prompt
    const meanings = await this.prisma.lexemeMeaning.findMany({
      where: { id: { in: meaningIds } },
      select: { id: true, word: true },
    });

    const job = await this.prisma.textGenerationJob.create({
      data: {
        userId,
        lexemeMeaningIds: meaningIds,
        level,
        topic,
        status: TextJobStatus.PENDING,
      },
    });

    // Fire-and-forget emit to RabbitMQ so the HTTP request returns immediately
    try {
      this.aiClient.emit(AI_PATTERNS.STORY_GENERATE, {
        jobId: job.id,
        userId,
        level,
        topic,
        lexemeMeaningIds: meaningIds,
        targetWords: meanings.map((item) => item.word),
      });
    } catch (error) {
      this.logger.error(
        `Failed to enqueue story generation job ${job.id}`,
        error,
      );
      await this.prisma.textGenerationJob.update({
        where: { id: job.id },
        data: {
          status: TextJobStatus.FAILED,
          error: 'Queue unavailable',
        },
      });
      return {
        cached: false,
        status: TextJobStatus.FAILED,
        textId: null,
        jobId: job.id,
      };
    }

    return {
      cached: false,
      status: TextJobStatus.PENDING,
      textId: null,
      jobId: job.id,
    };
  }

  async getGenerationJob(userId: string, jobId: string) {
    if (!isUuid(jobId)) {
      throw new NotFoundError('TextGenerationJob');
    }

    const job = await this.prisma.textGenerationJob.findFirst({
      where: { id: jobId, userId },
    });

    if (!job) {
      throw new NotFoundError('TextGenerationJob');
    }

    return job;
  }
}
