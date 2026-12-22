import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { AI_PATTERNS } from 'contracts';
import {
  CefrLevel,
  LevelEventType,
  TextJobStatus,
  TextProgressStatus,
  TextReactionType,
} from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { AI_SERVICE } from '../app/app-microservices.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProgressService } from '../progress/progress.service.js';
import { ReviewService } from '../srs/review.service.js';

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

type ReactionCounts = Record<TextReactionType, number>;

function createEmptyReactionCounts(): ReactionCounts {
  return {
    LOVE: 0,
    USEFUL: 0,
    TOO_EASY: 0,
    TOO_HARD: 0,
  };
}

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
    private readonly reviewService: ReviewService,
    private readonly progressService: ProgressService,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
  ) {}

  async listTexts(
    userId: string,
    filters?: {
      level?: CefrLevel;
      languageCode?: string;
      favoriteOnly?: boolean;
      cursor?: string;
      limit?: number;
    },
  ) {
    const normalizedLang = filters?.languageCode?.trim().toLowerCase();
    const limit = Math.min(Math.max(filters?.limit ?? 20, 1), 50);
    const validCursor =
      filters?.cursor && isUuid(filters.cursor) ? filters.cursor : undefined;

    const rows = await this.prisma.text.findMany({
      where: {
        ...(filters?.level ? { level: filters.level } : {}),
        ...(normalizedLang ? { languageCode: normalizedLang } : {}),
        ...(filters?.favoriteOnly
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

    const hasMore = rows.length > limit;
    const texts = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? (texts[texts.length - 1]?.id ?? null) : null;

    const reactionCountsMap = await this.getReactionCountsByTextIds(
      texts.map((text) => text.id),
    );

    const items = texts.map((text) => {
      const progress = text.progresses[0] ?? null;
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
        unknownWords: text.words.map((item) => item.word),
        isFavorite: Boolean(progress?.isFavorite),
        reaction: progress?.reaction ?? null,
        reactionCounts:
          reactionCountsMap.get(text.id) ?? createEmptyReactionCounts(),
        progress,
      };
    });

    return {
      items,
      nextCursor,
      hasMore,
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

    return {
      id: daily.slug,
      dbId: daily.id,
      title: daily.title,
      teaser: daily.teaser,
      topic: daily.topic,
      languageCode: daily.languageCode,
      level: daily.level,
      readingMinutes: daily.readingMinutes,
      coverUrl: daily.coverUrl,
      isDaily: daily.isDaily,
      unknownWords: daily.words.map((item) => item.word),
      progress: daily.progresses[0] ?? null,
    };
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
  ) {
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
  ): Promise<Map<string, ReactionCounts>> {
    const result = new Map<string, ReactionCounts>();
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
