import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Transactional } from '@nestjs-cls/transactional';
import { AI_PATTERNS, type TEvaluateLevelBatchResult } from 'contracts';
import { firstValueFrom, timeout } from 'rxjs';
import type { TProgressChannel } from 'types';
import {
  CefrLevel,
  LevelAssessmentKind,
  LevelConfidence,
  LevelEventType,
  TextProgressStatus,
  UserCardStatus,
} from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { AI_SERVICE } from '../app/app-microservices.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserCardsService } from '../user-cards/user-cards.service.js';
import { UserLanguageService } from '../user-language/user-language.service.js';
import {
  combineLevelSignals,
  computeDynamicChannelWeights,
  computeReadingEstimate,
  computeVocabEstimate,
  getDifficultyMultiplier,
} from './progress-signals.calculator.js';
import {
  DAILY_POINTS_CAP,
  DEFAULT_CALIBRATION_TARGET,
  LEVEL_POINT_THRESHOLDS,
  NEXT_LEVEL_MAP,
  PROGRESS_RULE_VERSION,
  SKILL_WEIGHTS,
} from './progress.constants.js';

@Injectable()
export class ProgressService {
  private readonly logger = new Logger(ProgressService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly userLanguageService: UserLanguageService,
    private readonly userCardsService: UserCardsService,
    @Inject(AI_SERVICE)
    private readonly aiClient: ClientProxy,
  ) {}

  @Transactional()
  async getOverview(userId: string, userLanguageId?: string) {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const activeLang = await this.userLanguageService.findProfileByUser(
      userId,
      userLanguageId,
    );

    const levelConfidence: LevelConfidence =
      activeLang?.levelConfidence ?? LevelConfidence.UNVERIFIED;
    const isCalibrating = levelConfidence === LevelConfidence.UNVERIFIED;
    const currentLevel: CefrLevel =
      activeLang?.assessedLevel ?? activeLang?.selfReportedLevel ?? 'B1';
    const targetLevel: CefrLevel = NEXT_LEVEL_MAP[currentLevel];
    const threshold = LEVEL_POINT_THRESHOLDS[currentLevel];
    const storedPoints = activeLang?.levelPoints ?? 0;
    const langCode = activeLang?.language?.code;
    const scopedUserLanguageId = activeLang?.id;

    const totalWordsPromise = this.userCardsService.countByScope({
      userId,
      userLanguageId: scopedUserLanguageId,
    });
    const reviewedWordsPromise = this.userCardsService.countByScope({
      userId,
      userLanguageId: scopedUserLanguageId,
      status: UserCardStatus.REVIEW,
    });
    const weeklyAddedWordsPromise = this.userCardsService.countRecentReviews({
      userId,
      userLanguageId: scopedUserLanguageId,
      since: weekAgo,
    });
    const recentReviewDatesPromise =
      this.userCardsService.findRecentReviewDates({
        userId,
        userLanguageId: scopedUserLanguageId,
        take: 120,
      });
    const normalizedLang = langCode?.trim().toLowerCase();
    const passedTextsCountPromise = this.prisma.textProgress.count({
      where: {
        userId,
        status: TextProgressStatus.PASSED,
        ...(normalizedLang ? { text: { languageCode: normalizedLang } } : {}),
      },
    });
    const levelEventsPromise = activeLang
      ? this.prisma.levelEvent.findMany({
          where: { userLanguageId: activeLang.id },
          select: { type: true, points: true },
        })
      : Promise.resolve([]);
    const pendingAssessmentPromise = activeLang
      ? this.prisma.levelAssessment.findFirst({
          where: {
            userLanguageId: activeLang.id,
            acknowledgedAt: null,
          },
          orderBy: { createdAt: 'desc' },
        })
      : Promise.resolve(null);
    const writingCountPromise = this.prisma.dailyQuestionAnswer.count({
      where: { userId },
    });

    const [
      totalWords,
      reviewedWords,
      weeklyAddedWords,
      recentReviewDates,
      passedTextsCount,
      levelEvents,
      pendingAssessment,
      writingCount,
    ] = await Promise.all([
      totalWordsPromise,
      reviewedWordsPromise,
      weeklyAddedWordsPromise,
      recentReviewDatesPromise,
      passedTextsCountPromise,
      levelEventsPromise,
      pendingAssessmentPromise,
      writingCountPromise,
    ]);

    const writingPoints = levelEvents
      .filter(
        (event) =>
          event.type === LevelEventType.WORD_USED_IN_WRITING ||
          event.type === LevelEventType.WRITTEN_ANSWER,
      )
      .reduce((sum, event) => sum + event.points, 0);

    const readingPoints = levelEvents
      .filter((event) => event.type === LevelEventType.QUIZ_PASSED)
      .reduce((sum, event) => sum + event.points, 0);

    const vocabPoints = levelEvents
      .filter((event) => event.type === LevelEventType.WORD_GRADUATED)
      .reduce((sum, event) => sum + event.points, 0);

    const hasWriting = writingPoints > 0 || writingCount > 0;
    const hasReading = readingPoints > 0 || passedTextsCount > 0;
    const hasVocabulary = totalWords > 0 || vocabPoints > 0;

    const activeChannels: TProgressChannel[] = [];
    if (hasWriting) activeChannels.push('writing');
    if (hasReading) activeChannels.push('reading');
    if (hasVocabulary) activeChannels.push('vocabulary');

    const dynamicWeights = computeDynamicChannelWeights(activeChannels);

    const writingTarget = threshold * Math.max(0.01, dynamicWeights.writing);
    const readingTarget = threshold * Math.max(0.01, dynamicWeights.reading);
    const vocabTarget = threshold * Math.max(0.01, dynamicWeights.vocabulary);

    const writingPercent = hasWriting
      ? Math.min(100, Math.round((writingPoints / Math.max(1, writingTarget)) * 100))
      : 0;
    const readingPercent = hasReading
      ? Math.min(
          100,
          Math.round(
            ((readingPoints + passedTextsCount * 2) / Math.max(1, readingTarget)) *
              100,
          ),
        )
      : 0;
    const vocabularyPercent =
      totalWords > 0
        ? Math.min(
            100,
            Math.round(
              Math.max(
                (reviewedWords / totalWords) * 100,
                (vocabPoints / Math.max(1, vocabTarget)) * 100,
              ),
            ),
          )
        : 0;

    const effectivePoints =
      storedPoints > 0
        ? storedPoints
        : writingPoints + readingPoints + vocabPoints + reviewedWords * 0.25;

    const progressPercent = Math.min(
      90,
      Math.round((effectivePoints / Math.max(1, threshold)) * 100),
    );

    const computedStreak = this.computeStreakDays(
      recentReviewDates,
      activeLang?.streakDays ?? 0,
    );

    const verdict = this.buildVerdict({
      isCalibrating,
      levelConfidence,
      activeChannels,
      totalWords,
      currentLevel,
      targetLevel,
    });

    return {
      currentLevel,
      targetLevel,
      assessedLevel: activeLang?.assessedLevel ?? null,
      levelConfidence,
      isCalibrating,
      activeChannels,
      levelPoints: Math.round(effectivePoints * 10) / 10,
      thresholdPoints: threshold,
      progressPercent,
      totalWords,
      reviewedWords,
      weeklyAddedWords,
      streakDays: computedStreak,
      streakFreezesLeft: activeLang?.streakFreezesLeft ?? 2,
      skills: {
        writing: {
          weightPercent: Math.round(dynamicWeights.writing * 100),
          baseWeightPercent: Math.round(SKILL_WEIGHTS.writing * 100),
          progressPercent: writingPercent,
          points: Math.round(writingPoints * 10) / 10,
          isActive: hasWriting,
        },
        reading: {
          weightPercent: Math.round(dynamicWeights.reading * 100),
          baseWeightPercent: Math.round(SKILL_WEIGHTS.reading * 100),
          progressPercent: readingPercent,
          points: Math.round(readingPoints * 10) / 10,
          isActive: hasReading,
          passedTextsCount,
        },
        vocabulary: {
          weightPercent: Math.round(dynamicWeights.vocabulary * 100),
          baseWeightPercent: Math.round(SKILL_WEIGHTS.vocabulary * 100),
          progressPercent: vocabularyPercent,
          points: Math.round(vocabPoints * 10) / 10,
          isActive: hasVocabulary,
        },
      },
      verdict,
      pendingVerdict: pendingAssessment
        ? {
            id: pendingAssessment.id,
            kind: pendingAssessment.kind,
            previousLevel: pendingAssessment.previousLevel,
            assessedCefr: pendingAssessment.assessedCefr,
            confidence: pendingAssessment.confidence,
            activeChannels: pendingAssessment.activeChannels as TProgressChannel[],
            verdictSummary: pendingAssessment.verdictSummary,
            createdAt: pendingAssessment.createdAt.toISOString(),
          }
        : null,
    };
  }

  @Transactional()
  async recordLevelEvent(params: {
    userId: string;
    userLanguageId?: string;
    type: LevelEventType;
    points: number;
    referenceId: string;
    contentLevel?: CefrLevel;
  }): Promise<boolean> {
    if (params.points <= 0) return false;

    const activeLang = await this.userLanguageService.findProfileByUser(
      params.userId,
      params.userLanguageId,
    );
    if (!activeLang) return false;

    const existing = await this.prisma.levelEvent.findUnique({
      where: {
        userLanguageId_type_referenceId: {
          userLanguageId: activeLang.id,
          type: params.type,
          referenceId: params.referenceId,
        },
      },
      select: { id: true },
    });

    if (existing) {
      return false;
    }

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const todayAggregate = await this.prisma.levelEvent.aggregate({
      where: {
        userLanguageId: activeLang.id,
        createdAt: { gte: startOfDay },
      },
      _sum: { points: true },
    });

    const todaySum = todayAggregate._sum.points ?? 0;
    if (todaySum >= DAILY_POINTS_CAP) {
      return false;
    }

    const workingLevel = activeLang.assessedLevel ?? activeLang.selfReportedLevel;
    const multiplier = params.contentLevel
      ? getDifficultyMultiplier(params.contentLevel, workingLevel)
      : 1;
    const rawPoints = Math.round(params.points * multiplier * 100) / 100;
    const awardedPoints = Math.min(rawPoints, DAILY_POINTS_CAP - todaySum);
    if (awardedPoints <= 0) return false;

    await this.prisma.levelEvent.create({
      data: {
        userLanguageId: activeLang.id,
        type: params.type,
        points: awardedPoints,
        referenceId: params.referenceId,
        ruleVersion: PROGRESS_RULE_VERSION,
      },
    });

    await this.userLanguageService.addLevelPoints(activeLang.id, awardedPoints);

    return true;
  }

  /**
   * Silently counts any meaningful practice (SRS review session, reading quiz,
   * or written answer) during background calibration. Never blocks progress or
   * demands a specific feature.
   */
  async registerPracticeSignal(
    userId: string,
    userLanguageId?: string,
  ): Promise<void> {
    const activeLang = await this.userLanguageService.findProfileByUser(
      userId,
      userLanguageId,
    );
    if (!activeLang) return;

    if (activeLang.levelConfidence !== LevelConfidence.UNVERIFIED) {
      return;
    }

    const updated = await this.prisma.userLanguage.update({
      where: { id: activeLang.id },
      data: {
        calibrationCompleted: { increment: 1 },
        lastActiveDay: new Date(),
      },
      select: {
        id: true,
        calibrationCompleted: true,
        calibrationTarget: true,
      },
    });

    const target = updated.calibrationTarget || DEFAULT_CALIBRATION_TARGET;
    if (updated.calibrationCompleted >= target) {
      await this.runLevelAssessment(userId, updated.id, LevelAssessmentKind.INITIAL_CALIBRATION);
    }
  }

  /**
   * Manually resets background calibration from Analytics. Earned levelPoints
   * are preserved so resetting never punishes the user.
   */
  async recalibrate(userId: string, userLanguageId?: string) {
    const activeLang = await this.userLanguageService.findProfileByUser(
      userId,
      userLanguageId,
    );
    if (!activeLang) {
      throw new NotFoundError('UserLanguage');
    }

    await this.prisma.userLanguage.update({
      where: { id: activeLang.id },
      data: {
        levelConfidence: LevelConfidence.UNVERIFIED,
        assessedLevel: null,
        calibrationCompleted: 0,
      },
    });

    return this.getOverview(userId, activeLang.id);
  }

  async acknowledgeAssessment(userId: string, assessmentId: string) {
    const assessment = await this.prisma.levelAssessment.findFirst({
      where: {
        id: assessmentId,
        userLanguage: { userId },
      },
      select: { id: true, acknowledgedAt: true },
    });

    if (!assessment) {
      throw new NotFoundError('LevelAssessment');
    }

    if (!assessment.acknowledgedAt) {
      await this.prisma.levelAssessment.update({
        where: { id: assessment.id },
        data: { acknowledgedAt: new Date() },
      });
    }

    return { ok: true, id: assessment.id };
  }

  async runLevelAssessment(
    userId: string,
    userLanguageId: string,
    kind: LevelAssessmentKind,
  ) {
    const activeLang = await this.prisma.userLanguage.findFirst({
      where: { id: userLanguageId, userId },
      include: { language: { select: { code: true } } },
    });
    if (!activeLang) return null;

    const langCode = activeLang.language?.code;

    const cardsPromise = this.prisma.userCard.findMany({
      where: { userLanguageId: activeLang.id },
      select: {
        reps: true,
        lapses: true,
        stability: true,
        selfMarkedKnown: true,
        status: true,
        lexemeMeaning: {
          select: { cefrLevel: true },
        },
      },
    });
    const textProgressesPromise = this.prisma.textProgress.findMany({
      where: {
        userId,
        ...(langCode ? { text: { languageCode: langCode } } : {}),
      },
      select: {
        bestScore: true,
        failedAttempts: true,
        status: true,
        text: { select: { level: true } },
      },
    });
    const writingAnswersPromise = this.prisma.dailyQuestionAnswer.findMany({
      where: {
        userId,
        ...(langCode ? { question: { languageCode: langCode } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { answer: true },
    });

    const [cards, textProgresses, writingAnswers] = await Promise.all([
      cardsPromise,
      textProgressesPromise,
      writingAnswersPromise,
    ]);

    const vocabCards = cards.map((card) => ({
      cefrLevel: card.lexemeMeaning?.cefrLevel ?? null,
      reps: card.reps,
      lapses: card.lapses,
      stability: card.stability,
      selfMarkedKnown: card.selfMarkedKnown,
      isReviewStatus: card.status === UserCardStatus.REVIEW,
    }));

    const readingItems = textProgresses.map((item) => ({
      level: item.text.level,
      bestScore: item.bestScore,
      failedAttempts: item.failedAttempts,
      passed: item.status === TextProgressStatus.PASSED,
    }));

    const previousLevel = activeLang.assessedLevel ?? activeLang.selfReportedLevel;
    let writingEstimate: CefrLevel | null = null;
    let writingVerdictSummary: string | null = null;
    let writingScores: Record<string, number> = {};

    // Invoke LLM only when the user actually wrote answers; otherwise 0 LLM cost.
    if (writingAnswers.length > 0) {
      const vocabPreview = computeVocabEstimate(vocabCards);
      const readingPreview = computeReadingEstimate(readingItems);

      try {
        const aiResult = await firstValueFrom(
          this.aiClient
            .send<TEvaluateLevelBatchResult>(AI_PATTERNS.EVALUATE_LEVEL_BATCH, {
              samples: writingAnswers.map((row) => row.answer),
              nativeLanguage: 'Russian',
              currentWorkingLevel: previousLevel,
              vocabEstimate: vocabPreview.level,
              readingEstimate: readingPreview.level,
              quizAvgScore: readingPreview.avgScore ?? null,
            })
            .pipe(timeout(10_000)),
        );
        writingEstimate = aiResult.estimatedCefr as CefrLevel;
        writingVerdictSummary = aiResult.verdictSummary;
        writingScores = aiResult.scores;
      } catch (error) {
        this.logger.warn(
          `Batch AI level evaluation unavailable for userLanguage ${activeLang.id}; falling back to deterministic signals`,
          error,
        );
      }
    }

    const allowDowngrade =
      activeLang.levelConfidence === LevelConfidence.UNVERIFIED;

    const combined = combineLevelSignals({
      fallbackLevel: previousLevel,
      previousLevel,
      vocabCards,
      readingItems,
      writingEstimate,
      writingVerdictSummary,
      allowDowngrade,
    });

    const assessment = await this.prisma.levelAssessment.create({
      data: {
        userLanguageId: activeLang.id,
        kind,
        previousLevel,
        assessedCefr: combined.assessedCefr,
        confidence: combined.confidence,
        activeChannels: combined.activeChannels,
        bandStats: combined.bandStats as unknown as object,
        quizAvgScore: combined.quizAvgScore,
        scores: writingScores as unknown as object,
        verdictSummary: combined.verdictSummary,
        ruleVersion: PROGRESS_RULE_VERSION,
      },
    });

    await this.prisma.userLanguage.update({
      where: { id: activeLang.id },
      data: {
        assessedLevel: combined.assessedCefr,
        levelConfidence: combined.confidence,
      },
    });

    return assessment;
  }

  private computeStreakDays(dates: Date[], storedStreak: number): number {
    if (dates.length === 0) return storedStreak;

    const activeDays = new Set(
      dates.map((date) => date.toISOString().slice(0, 10)),
    );

    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);

    if (!activeDays.has(todayKey) && !activeDays.has(yesterdayKey)) {
      return 0;
    }

    let streak = 0;
    const cursor = activeDays.has(todayKey) ? new Date(today) : yesterday;

    while (activeDays.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }

    return Math.max(streak, storedStreak);
  }

  private buildVerdict(params: {
    isCalibrating: boolean;
    levelConfidence: LevelConfidence;
    activeChannels: readonly TProgressChannel[];
    totalWords: number;
    currentLevel: CefrLevel;
    targetLevel: CefrLevel;
  }): string {
    if (params.isCalibrating) {
      return 'Уровень сейчас мягко калибруется в фоне по твоим реальным практикам — просто занимайся так, как удобно.';
    }
    if (params.totalWords === 0 && params.activeChannels.length === 0) {
      return 'Добавь первые слова или открой историю, чтобы мы точнее подстраивали сложность.';
    }
    if (params.levelConfidence === LevelConfidence.PROVISIONAL) {
      return `Ориентировочный уровень ${params.currentLevel} рассчитан по тем практикам, которыми ты пользуешься. Если захочешь — калибровку всегда можно сбросить выше.`;
    }
    return `Отличный темп! Ориентир ${params.currentLevel} → ${params.targetLevel} обновляется по твоей живой практике.`;
  }
}
