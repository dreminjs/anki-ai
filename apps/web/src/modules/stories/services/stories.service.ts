import { apiClient } from '../../infra/api';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import type { StoryItem } from '../models/stories.interface';

export interface SubmitStoryQuizResponse {
  passed: boolean;
  onCooldown: boolean;
  cooldownUntil: string | null;
  score: number;
  correctCount: number;
  totalCount: number;
  wrongQuestionIds: string[];
  boostedWordsCount: number;
}

export async function getStories(): Promise<StoryItem[]> {
  const languageCode = useActiveLanguageStore.getState().activeLanguageCode;
  const { data } = await apiClient.get<StoryItem[]>('/texts', {
    params: languageCode ? { languageCode } : undefined,
  });
  return data;
}

export async function getStoryById(storyId: string): Promise<StoryItem | null> {
  const { data } = await apiClient.get<StoryItem>(`/texts/${storyId}`);
  return data ?? null;
}

export async function submitStoryQuiz(
  storyId: string,
  answers: Array<{ questionId: string; selectedIndex: number }>,
): Promise<SubmitStoryQuizResponse> {
  const { data } = await apiClient.post<SubmitStoryQuizResponse>(
    `/texts/${storyId}/quiz-submit`,
    { answers },
  );
  return data;
}
