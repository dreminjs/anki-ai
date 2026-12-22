import type { UserWordCard, UserWordStatus } from '../../words';

export type SwipeDirection = 'LEFT' | 'RIGHT';
export type SwipeGrade = 1 | 2 | 3 | 4;

export interface StudyQueueEntry {
  queueKey: string;
  card: UserWordCard;
  isRetry: boolean;
}

export interface SubmitSwipeReviewPayload {
  userCardId: string;
  swipeDir: SwipeDirection;
  answerMs: number;
  clientEventId: string;
}

export interface SubmitSwipeReviewsBatchPayload {
  reviews: SubmitSwipeReviewPayload[];
}

export interface SubmitSwipeReviewsBatchResponse {
  processedCount: number;
  duplicateCount: number;
  results: Array<{
    userCardId: string;
    grade: SwipeGrade;
    duplicate: boolean;
  }>;
}

export interface SubmitSwipeReviewResponse {
  grade: SwipeGrade;
  userCard: {
    id: string;
    status: UserWordStatus;
    successDays: number;
    lastSuccessDay: string | null;
  };
}

export interface StudySessionStats {
  totalUniqueWords: number;
  recalledFirstTry: number;
  totalSwipes: number;
  averageAnswerMs: number;
  gradeCounts: Record<SwipeGrade, number>;
}
