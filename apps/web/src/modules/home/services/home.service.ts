import { apiClient, getAccessToken } from '../../infra/api';
import type { OnboardingCefrLevel } from '../../user/models/user.interface';
import {
  getTargetCefrLevel,
  SAMPLE_HOME_OVERVIEW,
} from '../helpers/home.mock';
import type { HomeOverviewData } from '../models/home.interface';

interface ApiUserLanguageItem {
  id: string;
  selfReportedLevel?: OnboardingCefrLevel;
  dailyRepeatWordsLimit?: number;
}

interface ApiUserCardItem {
  id: string;
  word?: string;
}

export async function fetchHomeOverview(options?: {
  username?: string | null;
}): Promise<HomeOverviewData> {
  const cleanName = options?.username?.trim();
  const userName = cleanName || SAMPLE_HOME_OVERVIEW.userName;
  const userInitial = userName.charAt(0).toUpperCase() || 'А';

  if (!getAccessToken()) {
    return {
      ...SAMPLE_HOME_OVERVIEW,
      userName,
      userInitial,
    };
  }

  try {
    const [languagesRes, cardsRes] = await Promise.allSettled([
      apiClient.get<ApiUserLanguageItem[]>('/user/languages'),
      apiClient.get<ApiUserCardItem[]>('/user-cards'),
    ]);

    const activeLang =
      languagesRes.status === 'fulfilled' ? languagesRes.value.data[0] : null;
    const userCards =
      cardsRes.status === 'fulfilled' ? cardsRes.value.data : null;

    const currentLevel =
      activeLang?.selfReportedLevel ??
      SAMPLE_HOME_OVERVIEW.levelProgress.currentLevel;
    const targetLevel = getTargetCefrLevel(currentLevel);

    const hasRealCards = Array.isArray(userCards) && userCards.length > 0;
    const previewWords = hasRealCards
      ? userCards
          .map((card) => card.word)
          .filter((word): word is string => Boolean(word))
          .slice(0, 6)
      : SAMPLE_HOME_OVERVIEW.wordsSession.previewWords;

    return {
      ...SAMPLE_HOME_OVERVIEW,
      userName,
      userInitial,
      isSampleData: !hasRealCards,
      levelProgress: {
        ...SAMPLE_HOME_OVERVIEW.levelProgress,
        currentLevel,
        targetLevel,
        totalWords: hasRealCards
          ? userCards.length
          : SAMPLE_HOME_OVERVIEW.levelProgress.totalWords,
      },
      wordsSession: {
        ...SAMPLE_HOME_OVERVIEW.wordsSession,
        previewWords:
          previewWords.length > 0
            ? previewWords
            : SAMPLE_HOME_OVERVIEW.wordsSession.previewWords,
      },
    };
  } catch {
    return {
      ...SAMPLE_HOME_OVERVIEW,
      userName,
      userInitial,
    };
  }
}
