import { apiClient } from '../../infra/api';
import type { UserWordCard } from '../../words';
import type {
  SubmitSwipeReviewPayload,
  SubmitSwipeReviewResponse,
} from '../models/study.interface';

export async function getStudyQueue(limit = 20): Promise<UserWordCard[]> {
  const { data } = await apiClient.get<UserWordCard[]>(
    '/user-cards/study-queue',
    {
      params: { limit },
    },
  );
  return data;
}

export async function submitCardReview(
  payload: SubmitSwipeReviewPayload,
): Promise<SubmitSwipeReviewResponse> {
  const { data } = await apiClient.post<SubmitSwipeReviewResponse>(
    '/user-cards/review',
    payload,
  );
  return data;
}
