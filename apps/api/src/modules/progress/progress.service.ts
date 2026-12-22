import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@nestjs-cls/transactional';
import {
  CefrLevel,
  LevelConfidence,
  LevelEventType,
  UserCardStatus,
} from '../../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TextsService } from '../texts/texts.service.js';
import { UserCardsService } from '../user-cards/user-cards.service.js';
import { UserLanguageService } from '../user-language/user-language.service.js';
import {
  LEVEL_POINT_THRESHOLDS,
  NEXT_LEVEL_MAP,
  PROGRESS_RULE_VERSION,
  SKILL_WEIGHTS,
} from './progress.constants.js';

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userLanguageService: UserLanguageService,
    private readonly userCardsService: UserCardsService,
    @Inject(forwardRef(() => TextsService))
    private readonly textsService: TextsService,
  ) {}

  @Transactional()
  async getOverview(userId: string, userLanguageId?: string) {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const activeLang = await this.userLanguageService.findProfileByUser(
      userId,
      userLanguageId,
    );

    const currentLevel: CefrLevel = activeLang?.selfReportedLevel ?? 'B1';
    const targetLevel: CefrLevel = NEXT_LEVEL_MAP[currentLevel];
    const levelConfidence: LevelConfidence =
      activeLang?.levelConfidence ?? LevelConfidence.UNVERIFIED;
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
    const passedTextsCountPromise = this.textsService.countPassedTexts(
      userId,
      langCode,
    );
    const levelEventsPromise = activeLang
      ? this.prisma.levelEvent.findMany({
          where: { userLanguageId: activeLang.id },
          select: { type: true, points: true },
        })
      : Promise.resolve([]);

    const [
      totalWords,
      reviewedWords,
      weeklyAddedWords,
      recentReviewDates,
      passedTextsCount,
      levelEvents,
    ] = await Promise.all([
      totalWordsPromise,
      reviewedWordsPromise,
      weeklyAddedWordsPromise,
      recentReviewDatesPromise,
      passedTextsCountPromise,
      levelEventsPromise,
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

    const writingTarget = threshold * SKILL_WEIGHTS.writing;
    const readingTarget = threshold * SKILL_WEIGHTS.reading;
    const vocabTarget = threshold * SKILL_WEIGHTS.vocabulary;

    const writingPercent = Math.min(
      100,
      Math.round((writingPoints / Math.max(1, writingTarget)) * 100),
    );
    const readingPercent = Math.min(
      100,
      Math.round(
        ((readingPoints + passedTextsCount * 2) / Math.max(1, readingTarget)) *
          100,
      ),
    );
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
      levelConfidence,
      writingPercent,
      readingPercent,
      vocabularyPercent,
      totalWords,
      targetLevel,
    });

    return {
      currentLevel,
      targetLevel,
      assessedLevel: activeLang?.assessedLevel ?? null,
      levelConfidence,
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
          weightPercent: 50,
          progressPercent: writingPercent,
          points: Math.round(writingPoints * 10) / 10,
        },
        reading: {
          weightPercent: 35,
          progressPercent: readingPercent,
          points: Math.round(readingPoints * 10) / 10,
          passedTextsCount,
        },
        vocabulary: {
          weightPercent: 15,
          progressPercent: vocabularyPercent,
          points: Math.round(vocabPoints * 10) / 10,
        },
      },
      verdict,
    };
  }

  @Transactional()
  async recordLevelEvent(params: {
    userId: string;
    userLanguageId?: string;
    type: LevelEventType;
    points: number;
    referenceId: string;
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

    await this.prisma.levelEvent.create({
      data: {
        userLanguageId: activeLang.id,
        type: params.type,
        points: params.points,
        referenceId: params.referenceId,
        ruleVersion: PROGRESS_RULE_VERSION,
      },
    });

    await this.userLanguageService.addLevelPoints(activeLang.id, params.points);

    return true;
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
    levelConfidence: LevelConfidence;
    writingPercent: number;
    readingPercent: number;
    vocabularyPercent: number;
    totalWords: number;
    targetLevel: CefrLevel;
  }): string {
    if (params.totalWords === 0) {
      return 'Добавь первые слова и пройди одну историю, чтобы мы начали считать твой реальный уровень.';
    }
    if (params.writingPercent < params.readingPercent) {
      return `Письмо даёт 50% вклада в переход на ${params.targetLevel} — добавь пару коротких ответов на «Вопрос дня» или после историй.`;
    }
    if (params.readingPercent < 30) {
      return `Словарь уже копится — закрепи слова через чтение историй с квизом, чтобы ускорить переход на ${params.targetLevel}.`;
    }
    if (params.levelConfidence === LevelConfidence.UNVERIFIED) {
      return `Текущий уровень пока помечен как заявленный. Продолжай практику письма и квизов для подтверждения ${params.targetLevel}.`;
    }
    return `Отличный темп! Поддерживай баланс письма, чтения и повторений для уверенного перехода на ${params.targetLevel}.`;
  }
}
