import {
  createLocalCollectionStore,
  type LocalCollectionItem,
} from '../../infra/storage';
import type { SubmitSwipeReviewPayload } from '../models/study.interface';

interface QueuedReviewRecord extends LocalCollectionItem {
  payload: SubmitSwipeReviewPayload;
  queuedAt: number;
}

const reviewQueueStore =
  createLocalCollectionStore<QueuedReviewRecord>('srs-review-queue');

export async function enqueuePendingReview(
  payload: SubmitSwipeReviewPayload,
): Promise<void> {
  await reviewQueueStore.put({
    id: payload.clientEventId,
    payload,
    queuedAt: Date.now(),
  });
}

export async function getPendingReviews(): Promise<SubmitSwipeReviewPayload[]> {
  const records = await reviewQueueStore.getAll();
  return records
    .sort((a, b) => a.queuedAt - b.queuedAt)
    .map((record) => record.payload);
}

export async function acknowledgePendingReviews(
  clientEventIds: readonly string[],
): Promise<void> {
  await reviewQueueStore.removeMany(clientEventIds);
}
