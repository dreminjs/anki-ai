import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../infra/api';
import type { OnboardingCefrLevel } from '../../user/models/user.interface';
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

export function useProgressOverviewQuery() {
  return useQuery({
    queryKey: ['progress', 'overview'],
    queryFn: async () => {
      const { data } =
        await apiClient.get<ProgressOverviewResponse>('/progress/overview');
      return data;
    },
    staleTime: 1000 * 60,
  });
}
