import type {
  TLevelEvaluation,
  TListTextsQueryDto,
  TSetTextReactionResponseDto,
} from 'types';
import { apiClient } from '../../infra/api';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import type {
  StoryItem,
  StoryReactionType,
} from '../models/stories.interface';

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

export interface ToggleFavoriteResponse {
  id: string;
  isFavorite: boolean;
}

export interface StoriesPageResponse {
  items: StoryItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function getStories(
  params: Partial<TListTextsQueryDto> = {},
): Promise<StoryItem[]> {
  const languageCode =
    params.languageCode ??
    useActiveLanguageStore.getState().activeLanguageCode;

  if (!languageCode) {
    throw new Error('languageCode is required to fetch stories');
  }

  const { data } = await apiClient.get<StoriesPageResponse | StoryItem[]>(
    '/texts',
    {
      params: {
        languageCode,
        ...(params.level ? { level: params.level } : {}),
        ...(params.cursor ? { cursor: params.cursor } : {}),
        ...(params.limit ? { limit: params.limit } : {}),
        ...(params.favoriteOnly ? { favoriteOnly: 'true' } : {}),
      },
    },
  );
  return Array.isArray(data) ? data : data.items;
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

export async function evaluateStoryOpenAnswer(
  storyId: string,
  answer: string,
): Promise<TLevelEvaluation> {
  const { data } = await apiClient.post<TLevelEvaluation>(
    `/texts/${storyId}/open-answer`,
    { answer: answer.trim() },
  );
  return data;
}

export async function toggleStoryFavorite(
  storyId: string,
  isFavorite?: boolean,
): Promise<ToggleFavoriteResponse> {
  const { data } = await apiClient.post<ToggleFavoriteResponse>(
    `/texts/${storyId}/favorite`,
    { isFavorite },
  );
  return data;
}

export async function setStoryReaction(
  storyId: string,
  reaction: StoryReactionType | null,
): Promise<TSetTextReactionResponseDto> {
  const { data } = await apiClient.post<TSetTextReactionResponseDto>(
    `/texts/${storyId}/reaction`,
    { reaction },
  );
  return data;
}
