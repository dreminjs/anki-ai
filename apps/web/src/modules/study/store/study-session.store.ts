import { create } from 'zustand';
import type { UserWordCard } from '../../words';
import type {
  StudyQueueEntry,
  SwipeDirection,
  SwipeGrade,
} from '../models/study.interface';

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

interface StudySessionStoreState {
  queue: StudyQueueEntry[];
  initialized: boolean;
  completedUniqueIds: Set<string>;
  recalledFirstTryIds: Set<string>;
  totalUniqueWords: number;
  gradeCounts: Record<SwipeGrade, number>;
  totalAnswerMs: number;
  totalSwipes: number;
  isRevealed: boolean;
  pendingSwipe: PendingSwipeState | null;
  lastFeedback: LastSwipeFeedback | null;

  initSession: (cards: UserWordCard[]) => void;
  reveal: () => void;
  recordSwipe: (pending: PendingSwipeState) => void;
  commitAdvance: (pending: PendingSwipeState) => void;
  resetCardView: () => void;
  clearFeedback: () => void;
  reset: () => void;
}

function createInitialState() {
  return {
    queue: [] as StudyQueueEntry[],
    initialized: false,
    completedUniqueIds: new Set<string>(),
    recalledFirstTryIds: new Set<string>(),
    totalUniqueWords: 0,
    gradeCounts: { ...INITIAL_GRADE_COUNTS },
    totalAnswerMs: 0,
    totalSwipes: 0,
    isRevealed: false,
    pendingSwipe: null as PendingSwipeState | null,
    lastFeedback: null as LastSwipeFeedback | null,
  };
}

export const useStudySessionStore = create<StudySessionStoreState>((set) => ({
  ...createInitialState(),

  initSession: (cards) =>
    set({
      queue: cards.map((card) => ({
        queueKey: card.id,
        card,
        isRetry: false,
      })),
      initialized: true,
      completedUniqueIds: new Set<string>(),
      recalledFirstTryIds: new Set<string>(),
      totalUniqueWords: cards.length,
      gradeCounts: { ...INITIAL_GRADE_COUNTS },
      totalAnswerMs: 0,
      totalSwipes: 0,
      isRevealed: false,
      pendingSwipe: null,
      lastFeedback: null,
    }),

  reveal: () => set({ isRevealed: true }),

  recordSwipe: (pending) =>
    set((state) => ({
      totalSwipes: state.totalSwipes + 1,
      totalAnswerMs: state.totalAnswerMs + pending.answerMs,
      gradeCounts: {
        ...state.gradeCounts,
        [pending.grade]: state.gradeCounts[pending.grade] + 1,
      },
      isRevealed: true,
      pendingSwipe: pending,
      lastFeedback: {
        id: Date.now(),
        grade: pending.grade,
        answerMs: pending.answerMs,
      },
    })),

  commitAdvance: (pending) =>
    set((state) => {
      const completedUniqueIds = new Set(state.completedUniqueIds);
      const recalledFirstTryIds = new Set(state.recalledFirstTryIds);

      if (pending.direction === 'RIGHT') {
        completedUniqueIds.add(pending.entry.card.id);
        if (!pending.entry.isRetry) {
          recalledFirstTryIds.add(pending.entry.card.id);
        }
      }

      const [, ...rest] = state.queue;
      const nextQueue =
        pending.direction === 'LEFT'
          ? [
              ...rest,
              {
                queueKey: `${pending.entry.card.id}-retry-${Date.now()}`,
                card: pending.entry.card,
                isRetry: true,
              },
            ]
          : rest;

      return {
        pendingSwipe: null,
        completedUniqueIds,
        recalledFirstTryIds,
        queue: nextQueue,
      };
    }),

  resetCardView: () => set({ isRevealed: false, pendingSwipe: null }),

  clearFeedback: () => set({ lastFeedback: null }),

  reset: () => set(createInitialState()),
}));
