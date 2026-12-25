import { apiClient } from '../../infra/api';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import type { OnboardingCefrLevel } from '../../user/models/user.interface';
import type {
  DailyQuestionItem,
  DailyStoryPreview,
  HomeOverviewData,
  PendingLevelVerdict,
} from '../models/home.interface';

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

interface ApiProgressOverview {
  currentLevel: OnboardingCefrLevel;
  targetLevel: OnboardingCefrLevel;
  levelConfidence: 'UNVERIFIED' | 'PROVISIONAL' | 'CONFIRMED';
  isCalibrating?: boolean;
  calibrationPercent?: number;
  progressPercent: number;
  totalWords: number;
  weeklyAddedWords: number;
  streakDays: number;
  pendingVerdict?: PendingLevelVerdict | null;
}

interface ApiUserLanguageItem {
  id: string;
  selfReportedLevel?: OnboardingCefrLevel;
  dailyRepeatWordsLimit?: number;
  language?: {
    id: string;
    code: string;
  };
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

export interface HomeContextData {
  initialQuestions: DailyQuestionItem[];
  dailyStory: DailyStoryPreview | null;
}

interface DailyQuestionsPage {
  items: DailyQuestionItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function fetchHomeContext(): Promise<HomeContextData> {
  const { activeLanguageCode } = useActiveLanguageStore.getState();

  const [questionsRes, dailyStoryRes] = await Promise.allSettled([
    apiClient.get<DailyQuestionsPage>('/questions/daily', {
      params: activeLanguageCode ? { languageCode: activeLanguageCode } : undefined,
    }),
    apiClient.get<DailyStoryPreview | null>('/texts/daily', {
      params: activeLanguageCode ? { languageCode: activeLanguageCode } : undefined,
    }),
  ]);

  return {
    initialQuestions:
      questionsRes.status === 'fulfilled' &&
      Array.isArray(questionsRes.value.data?.items)
        ? questionsRes.value.data.items
        : [],
    dailyStory:
      dailyStoryRes.status === 'fulfilled' ? dailyStoryRes.value.data : null,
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
      levelConfidence: 'UNVERIFIED',
      isCalibrating: true,
      calibrationPercent: 0,
      progressPercent: 0,
      totalWords: 0,
      weeklyAddedWords: 0,
      streakDays: 0,
    },
    pendingVerdict: null,
    initialQuestions: [],
    wordsSession: {
      status: 'completed',
      reviewCount: 0,
      newCount: 0,
      recalledCount: 0,
      totalTodayCount: 0,
      estimatedMinutes: 0,
      previewWords: [],
    },
    dailyStory: null,
  };

  const { activeUserLanguageId, activeLanguageCode, setActiveLanguage } =
    useActiveLanguageStore.getState();

  let userLanguages: ApiUserLanguageItem[] = [];
  let resolvedLanguageCode = activeLanguageCode;

  let cardsRes: PromiseSettledResult<{ data: ApiUserCardsPage | ApiUserCardItem[] }>;
  let progressRes: PromiseSettledResult<{ data: ApiProgressOverview }>;

  if (resolvedLanguageCode) {
    const [languagesRes, nextCardsRes, nextProgressRes] =
      await Promise.allSettled([
        apiClient.get<ApiUserLanguageItem[]>('/user/languages'),
        apiClient.get<ApiUserCardsPage | ApiUserCardItem[]>('/user-cards', {
          params: {
            limit: 6,
            languageCode: resolvedLanguageCode,
          },
        }),
        apiClient.get<ApiProgressOverview>('/progress/overview', {
          params: { languageCode: resolvedLanguageCode },
        }),
      ]);

    userLanguages =
      languagesRes.status === 'fulfilled' ? languagesRes.value.data : [];
    cardsRes = nextCardsRes;
    progressRes = nextProgressRes;
  } else {
    const languagesRes = await Promise.allSettled([
      apiClient.get<ApiUserLanguageItem[]>('/user/languages'),
    ]);
    userLanguages =
      languagesRes[0].status === 'fulfilled' ? languagesRes[0].value.data : [];
    const firstLang = userLanguages[0] ?? null;
    resolvedLanguageCode = firstLang?.language?.code ?? null;

    if (firstLang && resolvedLanguageCode) {
      setActiveLanguage({
        userLanguageId: firstLang.id,
        languageCode: resolvedLanguageCode,
      });
    }

    if (resolvedLanguageCode) {
      const [nextCardsRes, nextProgressRes] = await Promise.allSettled([
        apiClient.get<ApiUserCardsPage | ApiUserCardItem[]>('/user-cards', {
          params: {
            limit: 6,
            languageCode: resolvedLanguageCode,
          },
        }),
        apiClient.get<ApiProgressOverview>('/progress/overview', {
          params: { languageCode: resolvedLanguageCode },
        }),
      ]);
      cardsRes = nextCardsRes;
      progressRes = nextProgressRes;
    } else {
      return emptyOverview;
    }
  }

  const activeLang =
    userLanguages.find((item) => item.language?.code === resolvedLanguageCode) ??
    userLanguages[0] ??
    null;

  if (
    activeLang?.language?.code &&
    (!activeLanguageCode || activeUserLanguageId !== activeLang.id)
  ) {
    setActiveLanguage({
      userLanguageId: activeLang.id,
      languageCode: activeLang.language.code,
    });
  }
  const progress =
    progressRes.status === 'fulfilled' ? progressRes.value.data : null;
  const currentLevel: OnboardingCefrLevel =
    progress?.currentLevel ?? activeLang?.selfReportedLevel ?? 'B1';
  const targetLevel = progress?.targetLevel ?? getTargetCefrLevel(currentLevel);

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
    progress?.progressPercent ??
    (counts.ALL > 0
      ? Math.min(100, Math.round((counts.REVIEW / counts.ALL) * 100))
      : 0);

  return {
    ...emptyOverview,
    levelProgress: {
      currentLevel,
      targetLevel,
      levelConfidence: progress?.levelConfidence ?? 'UNVERIFIED',
      isCalibrating:
        progress?.isCalibrating ??
        (progress?.levelConfidence ?? 'UNVERIFIED') === 'UNVERIFIED',
      calibrationPercent: progress?.calibrationPercent ?? 0,
      progressPercent,
      totalWords: progress?.totalWords ?? counts.ALL,
      weeklyAddedWords: progress?.weeklyAddedWords ?? 0,
      streakDays: progress?.streakDays ?? 0,
    },
    pendingVerdict: progress?.pendingVerdict ?? null,
    initialQuestions: [],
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
    dailyStory: null,
  };
}
