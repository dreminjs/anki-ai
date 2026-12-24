import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../infra/api';
import type { OnboardingCefrLevel } from '../../user/models/user.interface';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import type { PendingLevelVerdict, ProgressChannel } from '../../home/models/home.interface';

export interface ProgressSkillItem {
  weightPercent: number;
  baseWeightPercent?: number;
  progressPercent: number;
  points: number;
  isActive?: boolean;
  passedTextsCount?: number;
}

export interface ProgressOverviewResponse {
  currentLevel: OnboardingCefrLevel;
  targetLevel: OnboardingCefrLevel;
  assessedLevel: OnboardingCefrLevel | null;
  levelConfidence: 'UNVERIFIED' | 'PROVISIONAL' | 'CONFIRMED';
  isCalibrating: boolean;
  calibrationPercent: number;
  activeChannels: ProgressChannel[];
  levelPoints: number;
  thresholdPoints: number;
  progressPercent: number;
  totalWords: number;
  reviewedWords: number;
  weeklyAddedWords: number;
  streakDays: number;
  streakFreezesLeft: number;
  skills: {
    writing: ProgressSkillItem;
    reading: ProgressSkillItem;
    vocabulary: ProgressSkillItem;
  };
  verdict: string;
  pendingVerdict: PendingLevelVerdict | null;
}

interface UserLanguageBootstrapItem {
  id: string;
  language?: { code: string };
}

async function resolveActiveLanguageCode(): Promise<string> {
  const { activeLanguageCode, setActiveLanguage } =
    useActiveLanguageStore.getState();

  if (activeLanguageCode) {
    return activeLanguageCode;
  }

  const { data } = await apiClient.get<UserLanguageBootstrapItem[]>(
    '/user/languages',
  );
  const first = data[0];
  const code = first?.language?.code;
  if (!first || !code) {
    throw new Error('No active user language profile found');
  }

  setActiveLanguage({
    userLanguageId: first.id,
    languageCode: code,
  });

  return code;
}

export function useProgressOverviewQuery() {
  const activeLanguageCode = useActiveLanguageStore(
    (state) => state.activeLanguageCode,
  );

  return useQuery({
    queryKey: ['progress', 'overview', activeLanguageCode ?? 'default'],
    queryFn: async () => {
      const languageCode =
        activeLanguageCode ?? (await resolveActiveLanguageCode());
      const { data } = await apiClient.get<ProgressOverviewResponse>(
        '/progress/overview',
        {
          params: { languageCode },
        },
      );
      return data;
    },
    staleTime: 1000 * 60,
  });
}
