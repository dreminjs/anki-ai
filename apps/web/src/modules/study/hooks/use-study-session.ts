import { useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { generateUuid } from '../../../shared/helpers/generate-uuid';
import { estimateSwipeGrade } from '../helpers/grade-preview';
import type {
  SubmitSwipeReviewPayload,
  SwipeDirection,
} from '../models/study.interface';
import { useStudyQueueQuery } from '../queries/use-study-queue.query';
import { useSubmitReviewsBatchMutation } from '../queries/use-submit-review.mutation';
import {
  acknowledgePendingReviews,
  enqueuePendingReview,
  getPendingReviews,
} from '../storage/review-outbox';
import {
  type PendingSwipeState,
  useStudySessionStore,
} from '../store/study-session.store';

const REVEAL_BEFORE_DISMISS_UNSEEN_MS = 1200;
const REVEAL_BEFORE_DISMISS_SEEN_MS = 380;

export function useStudySession(limit = 20) {
  const navigate = useNavigate();
  const queueQuery = useStudyQueueQuery(limit);
  const submitBatch = useSubmitReviewsBatchMutation();

  const initialized = useStudySessionStore((s) => s.initialized);
  const totalUniqueWords = useStudySessionStore((s) => s.totalUniqueWords);
  const queueLength = useStudySessionStore((s) => s.queue.length);
  const currentEntry = useStudySessionStore((s) => s.queue[0] ?? null);
  const isRevealed = useStudySessionStore((s) => s.isRevealed);
  const pendingSwipe = useStudySessionStore((s) => s.pendingSwipe);

  const initSession = useStudySessionStore((s) => s.initSession);
  const reveal = useStudySessionStore((s) => s.reveal);
  const recordSwipe = useStudySessionStore((s) => s.recordSwipe);
  const commitAdvanceAction = useStudySessionStore((s) => s.commitAdvance);
  const resetCardView = useStudySessionStore((s) => s.resetCardView);
  const clearFeedback = useStudySessionStore((s) => s.clearFeedback);
  const resetSession = useStudySessionStore((s) => s.reset);

  const shownAtRef = useRef<number>(performance.now());
  const revealedAnswerMsRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const pendingReviewsRef = useRef<SubmitSwipeReviewPayload[]>([]);
  const isFlushingRef = useRef(false);
  const submitBatchMutateRef = useRef(submitBatch.mutate);
  submitBatchMutateRef.current = submitBatch.mutate;

  const flushPendingReviews = useCallback(() => {
    if (isFlushingRef.current || pendingReviewsRef.current.length === 0) {
      return;
    }

    const batch = pendingReviewsRef.current.splice(0);
    const sentIds = batch.map((item) => item.clientEventId);
    isFlushingRef.current = true;

    submitBatchMutateRef.current(
      { reviews: batch },
      {
        onSuccess: () => {
          void acknowledgePendingReviews(sentIds);
        },
        onError: () => {
          pendingReviewsRef.current.unshift(...batch);
        },
        onSettled: () => {
          isFlushingRef.current = false;
        },
      },
    );
  }, []);

  useEffect(() => {
    if (initialized || !queueQuery.data) return;
    initSession(queueQuery.data);
  }, [initialized, queueQuery.data, initSession]);

  useEffect(() => {
    shownAtRef.current = performance.now();
    revealedAnswerMsRef.current = null;
    resetCardView();
  }, [currentEntry?.queueKey, resetCardView]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const commitAdvance = useCallback(
    (pending: PendingSwipeState) => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      commitAdvanceAction(pending);
    },
    [commitAdvanceAction],
  );

  const revealCard = useCallback(() => {
    if (pendingSwipe) {
      commitAdvance(pendingSwipe);
      return;
    }
    if (isRevealed || !currentEntry) return;
    revealedAnswerMsRef.current = Math.max(
      1,
      Math.round(performance.now() - shownAtRef.current),
    );
    reveal();
  }, [pendingSwipe, commitAdvance, isRevealed, currentEntry, reveal]);

  const handleSwipe = useCallback(
    (direction: SwipeDirection) => {
      if (!currentEntry) return;

      if (pendingSwipe) {
        commitAdvance(pendingSwipe);
        return;
      }

      const wasAlreadyRevealed = isRevealed;
      const answerMs =
        revealedAnswerMsRef.current ??
        Math.max(1, Math.round(performance.now() - shownAtRef.current));
      const estimatedGrade = estimateSwipeGrade(direction, answerMs);

      const reviewPayload: SubmitSwipeReviewPayload = {
        userCardId: currentEntry.card.id,
        swipeDir: direction,
        answerMs,
        clientEventId: generateUuid(),
      };

      pendingReviewsRef.current.push(reviewPayload);
      void enqueuePendingReview(reviewPayload);

      const pending: PendingSwipeState = {
        direction,
        grade: estimatedGrade,
        answerMs,
        entry: currentEntry,
      };
      recordSwipe(pending);

      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        clearFeedback();
      }, 1500);

      const delayMs = wasAlreadyRevealed
        ? REVEAL_BEFORE_DISMISS_SEEN_MS
        : REVEAL_BEFORE_DISMISS_UNSEEN_MS;

      advanceTimerRef.current = window.setTimeout(() => {
        commitAdvance(pending);
      }, delayMs);
    },
    [
      currentEntry,
      pendingSwipe,
      isRevealed,
      recordSwipe,
      clearFeedback,
      commitAdvance,
    ],
  );

  useEffect(() => {
    if (!currentEntry) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        revealCard();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleSwipe('RIGHT');
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleSwipe('LEFT');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentEntry, revealCard, handleSwipe]);

  const restartSession = useCallback(() => {
    flushPendingReviews();
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    resetSession();
    void queueQuery.refetch();
  }, [flushPendingReviews, resetSession, queueQuery]);

  const isComplete = initialized && totalUniqueWords > 0 && queueLength === 0;
  const isEmpty = initialized && totalUniqueWords === 0;

  useEffect(() => {
    if (isComplete) {
      flushPendingReviews();
    }
  }, [isComplete, flushPendingReviews]);

  useEffect(() => {
    let active = true;
    void getPendingReviews().then((stored) => {
      if (!active || stored.length === 0) return;

      const existingIds = new Set(
        pendingReviewsRef.current.map((item) => item.clientEventId),
      );
      const missing = stored.filter(
        (item) => !existingIds.has(item.clientEventId),
      );
      if (missing.length > 0) {
        pendingReviewsRef.current.unshift(...missing);
        flushPendingReviews();
      }
    });

    return () => {
      active = false;
    };
  }, [flushPendingReviews]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingReviews();
      }
    };
    const handlePageHide = () => {
      flushPendingReviews();
    };
    const handleOnline = () => {
      flushPendingReviews();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('online', handleOnline);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('online', handleOnline);
      flushPendingReviews();
      resetSession();
    };
  }, [flushPendingReviews, resetSession]);

  return {
    revealCard,
    handleSwipe,
    isLoading: queueQuery.isPending,
    isError: queueQuery.isError,
    isEmpty,
    isComplete,
    refetch: () => {
      void queueQuery.refetch();
    },
    restartSession,
    goHome: () => {
      flushPendingReviews();
      void navigate('/');
    },
    goAddWord: () => {
      flushPendingReviews();
      void navigate('/words/new');
    },
  };
}
