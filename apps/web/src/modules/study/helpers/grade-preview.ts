import type { SwipeDirection, SwipeGrade } from '../models/study.interface';

export const FAST_RECALL_MS = 2500;
export const GOOD_RECALL_MS = 6000;

export function estimateSwipeGrade(
  swipeDir: SwipeDirection,
  answerMs: number,
): SwipeGrade {
  if (swipeDir === 'LEFT') {
    return 1;
  }
  if (answerMs < FAST_RECALL_MS) {
    return 4;
  }
  if (answerMs <= GOOD_RECALL_MS) {
    return 3;
  }
  return 2;
}

export function formatAnswerSeconds(answerMs: number): string {
  const seconds = Math.max(0.1, answerMs / 1000);
  return seconds < 10 ? seconds.toFixed(1) : Math.round(seconds).toString();
}
