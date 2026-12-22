import { apiClient } from '../../infra/api';
import type { UserWordCard } from '../../words';
import type {
  SubmitSwipeReviewPayload,
  SubmitSwipeReviewResponse,
  SubmitSwipeReviewsBatchPayload,
  SubmitSwipeReviewsBatchResponse,
} from '../models/study.interface';

export interface SrsSessionResponse {
  items: UserWordCard[];
  ctaKind: 'STUDY_NEW' | 'REVIEW_DUE' | 'DONE';
  dueCount: number;
  newCount: number;
  autoPaused: boolean;
  dailyNewLimit: number;
  introducedTodayCount: number;
  estimatedMinutes: number;
}

export async function getStudyQueue(limit = 20): Promise<UserWordCard[]> {
  const { data } = await apiClient.get<SrsSessionResponse>('/srs/session', {
    params: { limit },
  });
  return data.items;
}

export async function submitCardReview(
  payload: SubmitSwipeReviewPayload,
): Promise<SubmitSwipeReviewResponse> {
  const { data } = await apiClient.post<SubmitSwipeReviewResponse>(
    '/srs/reviews',
    payload,
  );
  return data;
}

export async function submitCardReviewsBatch(
  payload: SubmitSwipeReviewsBatchPayload,
): Promise<SubmitSwipeReviewsBatchResponse> {
  const { data } = await apiClient.post<SubmitSwipeReviewsBatchResponse>(
    '/srs/reviews/batch',
    payload,
  );
  return data;
}

export async function markCardAsKnown(userCardId: string): Promise<void> {
  await apiClient.post(`/srs/cards/${userCardId}/known`);
}
