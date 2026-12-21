import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { estimateSwipeGrade } from '../helpers/grade-preview';
import type {
  StudyQueueEntry,
  StudySessionStats,
  SwipeDirection,
  SwipeGrade,
} from '../models/study.interface';
import { useStudyQueueQuery } from '../queries/use-study-queue.query';
import { useSubmitReviewMutation } from '../queries/use-submit-review.mutation';

export interface LastSwipeFeedback {
  id: number;
  grade: SwipeGrade;
  answerMs: number;
}

export interface PendingSwipeState {
  direction: SwipeDirection;
  grade: SwipeGrade;
  answerMs: number;
  entry: StudyQueueEntry;
}

const INITIAL_GRADE_COUNTS: Record<SwipeGrade, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
};

const REVEAL_BEFORE_DISMISS_UNSEEN_MS = 1200;
const REVEAL_BEFORE_DISMISS_SEEN_MS = 380;

export function useStudySession(limit = 20) {
  const navigate = useNavigate();
  const queueQuery = useStudyQueueQuery(limit);
  const submitReview = useSubmitReviewMutation();

  const [queue, setQueue] = useState<StudyQueueEntry[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [completedUniqueIds, setCompletedUniqueIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [recalledFirstTryIds, setRecalledFirstTryIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [totalUniqueWords, setTotalUniqueWords] = useState(0);
  const [gradeCounts, setGradeCounts] =
    useState<Record<SwipeGrade, number>>(INITIAL_GRADE_COUNTS);
  const [totalAnswerMs, setTotalAnswerMs] = useState(0);
  const [totalSwipes, setTotalSwipes] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [pendingSwipe, setPendingSwipe] = useState<PendingSwipeState | null>(
    null,
  );
  const [lastFeedback, setLastFeedback] = useState<LastSwipeFeedback | null>(
    null,
  );

  const shownAtRef = useRef<number>(performance.now());
  const revealedAnswerMsRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialized || !queueQuery.data) return;

    const entries: StudyQueueEntry[] = queueQuery.data.map((card) => ({
      queueKey: card.id,
      card,
      isRetry: false,
    }));

    setQueue(entries);
    setTotalUniqueWords(entries.length);
    setInitialized(true);
  }, [initialized, queueQuery.data]);

  const currentEntry = queue[0] ?? null;

  useEffect(() => {
    shownAtRef.current = performance.now();
    revealedAnswerMsRef.current = null;
    setIsRevealed(false);
    setPendingSwipe(null);
  }, [currentEntry?.queueKey]);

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

  const commitAdvance = useCallback((pending: PendingSwipeState) => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    setPendingSwipe(null);

    if (pending.direction === 'RIGHT') {
      setCompletedUniqueIds((prev) => {
        const next = new Set(prev);
        next.add(pending.entry.card.id);
        return next;
      });

      if (!pending.entry.isRetry) {
        setRecalledFirstTryIds((prev) => {
          const next = new Set(prev);
          next.add(pending.entry.card.id);
          return next;
        });
      }
    }

    setQueue((prev) => {
      const [, ...rest] = prev;
      if (pending.direction === 'LEFT') {
        return [
          ...rest,
          {
            queueKey: `${pending.entry.card.id}-retry-${Date.now()}`,
            card: pending.entry.card,
            isRetry: true,
          },
        ];
      }
      return rest;
    });
  }, []);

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
    setIsRevealed(true);
  }, [pendingSwipe, commitAdvance, isRevealed, currentEntry]);

  const handleSwipe = useCallback(
    (direction: SwipeDirection) => {
      if (!currentEntry) return;

      // If user swipes while card is already showing its post-swipe reveal, let them dismiss immediately
      if (pendingSwipe) {
        commitAdvance(pendingSwipe);
        return;
      }

      const wasAlreadyRevealed = isRevealed;
      const answerMs =
        revealedAnswerMsRef.current ??
        Math.max(1, Math.round(performance.now() - shownAtRef.current));
      const estimatedGrade = estimateSwipeGrade(direction, answerMs);

      const clientEventId =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

      submitReview.mutate({
        userCardId: currentEntry.card.id,
        swipeDir: direction,
        answerMs,
        clientEventId,
      });

      setTotalSwipes((prev) => prev + 1);
      setTotalAnswerMs((prev) => prev + answerMs);
      setGradeCounts((prev) => ({
        ...prev,
        [estimatedGrade]: prev[estimatedGrade] + 1,
      }));

      // Always reveal the card content before removing it
      setIsRevealed(true);

      const pending: PendingSwipeState = {
        direction,
        grade: estimatedGrade,
        answerMs,
        entry: currentEntry,
      };
      setPendingSwipe(pending);

      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      setLastFeedback({
        id: Date.now(),
        grade: estimatedGrade,
        answerMs,
      });
      feedbackTimerRef.current = window.setTimeout(() => {
        setLastFeedback(null);
      }, 1500);

      const delayMs = wasAlreadyRevealed
        ? REVEAL_BEFORE_DISMISS_SEEN_MS
        : REVEAL_BEFORE_DISMISS_UNSEEN_MS;

      advanceTimerRef.current = window.setTimeout(() => {
        commitAdvance(pending);
      }, delayMs);
    },
    [currentEntry, pendingSwipe, isRevealed, submitReview, commitAdvance],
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
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setPendingSwipe(null);
    setInitialized(false);
    setQueue([]);
    setCompletedUniqueIds(new Set());
    setRecalledFirstTryIds(new Set());
    setTotalUniqueWords(0);
    setGradeCounts(INITIAL_GRADE_COUNTS);
    setTotalAnswerMs(0);
    setTotalSwipes(0);
    setLastFeedback(null);
    void queueQuery.refetch();
  }, [queueQuery]);

  const stats = useMemo<StudySessionStats>(
    () => ({
      totalUniqueWords,
      recalledFirstTry: recalledFirstTryIds.size,
      totalSwipes,
      averageAnswerMs:
        totalSwipes > 0 ? Math.round(totalAnswerMs / totalSwipes) : 0,
      gradeCounts,
    }),
    [
      totalUniqueWords,
      recalledFirstTryIds.size,
      totalSwipes,
      totalAnswerMs,
      gradeCounts,
    ],
  );

  const isComplete = initialized && totalUniqueWords > 0 && queue.length === 0;
  const isEmpty = initialized && totalUniqueWords === 0;
  const progressPercent =
    totalUniqueWords > 0
      ? Math.round((completedUniqueIds.size / totalUniqueWords) * 100)
      : 0;

  return {
    currentEntry,
    nextEntry: queue[1] ?? null,
    completedCount: completedUniqueIds.size,
    totalUniqueWords,
    progressPercent,
    isRevealed,
    pendingDirection: pendingSwipe?.direction ?? null,
    revealCard,
    handleSwipe,
    lastFeedback,
    stats,
    isLoading: queueQuery.isPending,
    isError: queueQuery.isError,
    isEmpty,
    isComplete,
    refetch: () => {
      void queueQuery.refetch();
    },
    restartSession,
    goHome: () => void navigate('/'),
    goAddWord: () => void navigate('/words/new'),
  };
}
