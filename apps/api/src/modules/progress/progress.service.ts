import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Transactional } from '@nestjs-cls/transactional';
import { AI_PATTERNS, type TEvaluateLevelBatchResult } from 'contracts';
import { firstValueFrom, timeout } from 'rxjs';
import type { TProgressOverview } from 'types';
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
import { UserLanguageService } from '../user-language/user-language.service.js';
import { ProgressOverviewService } from './progress-overview.service.js';
import {
  combineLevelSignals,
  computeReadingEstimate,
  computeVocabEstimate,
  getDifficultyMultiplier,
} from './progress-signals.calculator.js';
import {
  DAILY_POINTS_CAP,
  DEFAULT_CALIBRATION_TARGET,
  PROGRESS_RULE_VERSION,
} from './progress.constants.js';

@Injectable()
export class ProgressService {
  private readonly logger = new Logger(ProgressService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly userLanguageService: UserLanguageService,
    private readonly progressOverviewService: ProgressOverviewService,
    @Inject(AI_SERVICE)
    private readonly aiClient: ClientProxy,
  ) { }

  async getOverview(
    userId: string,
    languageCode: string,
  ): Promise<TProgressOverview> {
    return this.progressOverviewService.getOverview(userId, languageCode);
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
  async recalibrate(userId: string, languageCode: string) {
    const activeLang = await this.userLanguageService.findByCodeAndUser(
      userId,
      languageCode,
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

    return this.getOverview(userId, activeLang.language.code);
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
      where: { userLanguageId: activeLang.id, isExcluded: false },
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
}
