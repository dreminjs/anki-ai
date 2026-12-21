import { apiClient, getAccessToken } from '../../infra/api';
import type { OnboardingCefrLevel } from '../../user/models/user.interface';
import {
  PREFETCHED_DAILY_QUESTIONS,
  SAMPLE_HOME_OVERVIEW,
} from '../helpers/home.mock';
import type { HomeOverviewData } from '../models/home.interface';

const NEXT_LEVEL_MAP: Record<OnboardingCefrLevel, OnboardingCefrLevel> = {
  A1: 'A2',
  A2: 'B1',
  B1: 'B2',
  B2: 'C1',
  C1: 'C2',
  C2: 'C2',
};

function getTargetCefrLevel(
  current: OnboardingCefrLevel,
): OnboardingCefrLevel {
  return NEXT_LEVEL_MAP[current];
}

interface ApiUserLanguageItem {
  id: string;
  selfReportedLevel?: OnboardingCefrLevel;
  dailyRepeatWordsLimit?: number;
}

interface ApiUserCardItem {
  id: string;
  word?: string;
  status?: 'NEW' | 'LEARNING' | 'REVIEW';
}

interface ApiUserCardsPage {
  items: ApiUserCardItem[];
  counts?: {
    ALL: number;
    NEW: number;
    LEARNING: number;
    REVIEW: number;
  };
}

export async function fetchHomeOverview(options?: {
  username?: string | null;
}): Promise<HomeOverviewData> {
  const userName = options?.username?.trim() || '';
  const userInitial = userName ? userName.charAt(0).toUpperCase() : '•';

  const emptyOverview: HomeOverviewData = {
    userInitial,
    userName,
    isSampleData: false,
    levelProgress: {
      currentLevel: 'A1',
      targetLevel: 'A2',
      progressPercent: 0,
      totalWords: 0,
      weeklyAddedWords: 0,
      streakDays: 0,
    },
    initialQuestions: PREFETCHED_DAILY_QUESTIONS,
    wordsSession: {
      status: 'completed',
      reviewCount: 0,
      newCount: 0,
      recalledCount: 0,
      totalTodayCount: 0,
      estimatedMinutes: 0,
      previewWords: [],
    },
    dailyStory: SAMPLE_HOME_OVERVIEW.dailyStory,
  };

  if (!getAccessToken()) {
    return emptyOverview;
  }

  const [languagesRes, cardsRes] = await Promise.allSettled([
    apiClient.get<ApiUserLanguageItem[]>('/user/languages'),
    apiClient.get<ApiUserCardsPage | ApiUserCardItem[]>('/user-cards', {
      params: { limit: 6 },
    }),
  ]);

  const activeLang =
    languagesRes.status === 'fulfilled' ? languagesRes.value.data[0] : null;
  const currentLevel: OnboardingCefrLevel =
    activeLang?.selfReportedLevel ?? 'B1';
  const targetLevel = getTargetCefrLevel(currentLevel);

  const cardsPayload =
    cardsRes.status === 'fulfilled' ? cardsRes.value.data : null;

  const cardsList = Array.isArray(cardsPayload)
    ? cardsPayload
    : (cardsPayload?.items ?? []);
  const counts = Array.isArray(cardsPayload)
    ? {
        ALL: cardsPayload.length,
        NEW: cardsPayload.filter((card) => card.status === 'NEW').length,
        LEARNING: cardsPayload.filter((card) => card.status === 'LEARNING')
          .length,
        REVIEW: cardsPayload.filter((card) => card.status === 'REVIEW').length,
      }
    : (cardsPayload?.counts ?? {
        ALL: cardsList.length,
        NEW: 0,
        LEARNING: 0,
        REVIEW: 0,
      });

  const reviewCount = counts.LEARNING + counts.REVIEW;
  const newCount = counts.NEW;
  const totalDue = reviewCount + newCount;
  const previewWords = cardsList
    .map((card) => card.word)
    .filter((word): word is string => Boolean(word))
    .slice(0, 6);

  const dailyLimit = activeLang?.dailyRepeatWordsLimit ?? 20;
  const progressPercent =
    counts.ALL > 0
      ? Math.min(100, Math.round((counts.REVIEW / counts.ALL) * 100))
      : 0;

  return {
    ...emptyOverview,
    levelProgress: {
      currentLevel,
      targetLevel,
      progressPercent,
      totalWords: counts.ALL,
      weeklyAddedWords: 0,
      streakDays: 0,
    },
    wordsSession: {
      status: totalDue > 0 ? 'pending' : 'completed',
      reviewCount,
      newCount,
      recalledCount: counts.REVIEW,
      totalTodayCount: Math.min(totalDue, dailyLimit),
      estimatedMinutes:
        totalDue > 0 ? Math.max(1, Math.round(totalDue * 0.2)) : 0,
      previewWords,
    },
  };
}
