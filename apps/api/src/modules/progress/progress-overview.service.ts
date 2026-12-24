import { Injectable } from '@nestjs/common';
import type { TProgressOverview } from 'types';
import {
  CefrLevel,
  LevelConfidence,
  TextProgressStatus,
  UserCardStatus,
} from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserCardsService } from '../user-cards/user-cards.service.js';
import { UserLanguageService } from '../user-language/user-language.service.js';
import { computeDynamicChannelWeights } from './progress-signals.calculator.js';
import {
  LEVEL_POINT_THRESHOLDS,
  NEXT_LEVEL_MAP,
} from './progress.constants.js';
import {
  aggregateLevelEventPoints,
  buildProgressVerdict,
  calculateCalibrationPercent,
  calculateSkillPercents,
  computeStreakDays,
  resolveActiveChannels,
} from './progress.helpers.js';
import { toProgressOverviewDto } from './progress.mapper.js';

const WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class ProgressOverviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userLanguageService: UserLanguageService,
    private readonly userCardsService: UserCardsService,
  ) {}

  async getOverview(
    userId: string,
    languageCode: string,
  ): Promise<TProgressOverview> {
    const activeLang = await this.userLanguageService.findByCodeAndUser(
      userId,
      languageCode,
    );
    if (!activeLang) {
      throw new NotFoundError('UserLanguage');
    }

    const weekAgo = new Date(Date.now() - WEEK_IN_MS);
    const normalizedLang = activeLang.language.code.trim().toLowerCase();

    const metrics = await this.fetchOverviewMetrics({
      userId,
      userLanguageId: activeLang.id,
      languageCode: normalizedLang,
      weekAgo,
    });

    const levelConfidence: LevelConfidence = activeLang.levelConfidence;
    const isCalibrating = levelConfidence === LevelConfidence.UNVERIFIED;
    const calibrationPercent = calculateCalibrationPercent(
      isCalibrating,
      activeLang.calibrationCompleted,
      activeLang.calibrationTarget,
    );

    const currentLevel: CefrLevel =
      activeLang.assessedLevel ?? activeLang.selfReportedLevel ?? 'B1';
    const targetLevel: CefrLevel = NEXT_LEVEL_MAP[currentLevel];
    const thresholdPoints = LEVEL_POINT_THRESHOLDS[currentLevel];

    const points = aggregateLevelEventPoints(metrics.levelEvents);
    const { activeChannels, hasWriting, hasReading, hasVocabulary } =
      resolveActiveChannels({
        points,
        writingCount: metrics.writingCount,
        passedTextsCount: metrics.passedTextsCount,
        totalWords: metrics.totalWords,
      });

    const dynamicWeights = computeDynamicChannelWeights(activeChannels);
    const skillPercents = calculateSkillPercents({
      points,
      dynamicWeights,
      threshold: thresholdPoints,
      hasWriting,
      hasReading,
      passedTextsCount: metrics.passedTextsCount,
      totalWords: metrics.totalWords,
      reviewedWords: metrics.reviewedWords,
    });

    const effectivePoints =
      activeLang.levelPoints > 0
        ? activeLang.levelPoints
        : points.writing +
          points.reading +
          points.vocabulary +
          metrics.reviewedWords * 0.25;

    const progressPercent = Math.min(
      90,
      Math.round((effectivePoints / Math.max(1, thresholdPoints)) * 100),
    );

    const streakDays = computeStreakDays(
      metrics.recentReviewDates,
      activeLang.streakDays,
    );

    const verdict = buildProgressVerdict({
      isCalibrating,
      levelConfidence,
      activeChannels,
      totalWords: metrics.totalWords,
      currentLevel,
      targetLevel,
    });

    return toProgressOverviewDto({
      currentLevel,
      targetLevel,
      assessedLevel: activeLang.assessedLevel,
      levelConfidence,
      isCalibrating,
      calibrationPercent,
      activeChannels,
      effectivePoints,
      thresholdPoints,
      progressPercent,
      totalWords: metrics.totalWords,
      reviewedWords: metrics.reviewedWords,
      weeklyAddedWords: metrics.weeklyAddedWords,
      streakDays,
      streakFreezesLeft: activeLang.streakFreezesLeft,
      points,
      dynamicWeights,
      skillPercents,
      hasWriting,
      hasReading,
      hasVocabulary,
      passedTextsCount: metrics.passedTextsCount,
      verdict,
      pendingAssessment: metrics.pendingAssessment,
    });
  }

  private async fetchOverviewMetrics(params: {
    userId: string;
    userLanguageId: string;
    languageCode: string;
    weekAgo: Date;
  }) {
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
      this.userCardsService.countByScope({
        userId: params.userId,
        userLanguageId: params.userLanguageId,
      }),
      this.userCardsService.countByScope({
        userId: params.userId,
        userLanguageId: params.userLanguageId,
        status: UserCardStatus.REVIEW,
      }),
      this.userCardsService.countRecentReviews({
        userId: params.userId,
        userLanguageId: params.userLanguageId,
        since: params.weekAgo,
      }),
      this.userCardsService.findRecentReviewDates({
        userId: params.userId,
        userLanguageId: params.userLanguageId,
        take: 120,
      }),
      this.prisma.textProgress.count({
        where: {
          userId: params.userId,
          status: TextProgressStatus.PASSED,
          text: { languageCode: params.languageCode },
        },
      }),
      this.prisma.levelEvent.findMany({
        where: { userLanguageId: params.userLanguageId },
        select: { type: true, points: true },
      }),
      this.prisma.levelAssessment.findFirst({
        where: {
          userLanguageId: params.userLanguageId,
          acknowledgedAt: null,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.dailyQuestionAnswer.count({
        where: {
          userId: params.userId,
          question: { languageCode: params.languageCode },
        },
      }),
    ]);

    return {
      totalWords,
      reviewedWords,
      weeklyAddedWords,
      recentReviewDates,
      passedTextsCount,
      levelEvents,
      pendingAssessment,
      writingCount,
    };
  }
}
