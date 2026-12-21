export type SwipeDirectionInput = 'LEFT' | 'RIGHT';

export const FAST_RECALL_THRESHOLD_MS = 2500;
export const GOOD_RECALL_THRESHOLD_MS = 6000;

/**
 * Maps swipe direction + reaction time (answerMs) to a 1..4 recall grade:
 * - LEFT  -> 1 (Again)
 * - RIGHT < 2500ms -> 4 (Easy)
 * - RIGHT <= 6000ms -> 3 (Good)
 * - RIGHT > 6000ms -> 2 (Hard)
 */
export function calculateSwipeGrade(
  swipeDir: SwipeDirectionInput,
  answerMs: number,
): 1 | 2 | 3 | 4 {
  if (swipeDir === 'LEFT') {
    return 1;
  }

  const clampedMs = Math.max(0, answerMs);
  if (clampedMs < FAST_RECALL_THRESHOLD_MS) {
    return 4;
  }
  if (clampedMs <= GOOD_RECALL_THRESHOLD_MS) {
    return 3;
  }
  return 2;
}
