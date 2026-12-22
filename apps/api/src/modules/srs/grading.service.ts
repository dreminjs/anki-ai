import { Injectable } from '@nestjs/common';
import type { SrsGrade } from './srs.types.js';

export type SwipeDir = 'LEFT' | 'RIGHT';

export const SRS_RULE_VERSION = 1;
export const COLD_START_MIN_SWIPES = 30;
export const MIN_CONSCIOUS_ANSWER_MS = 400;
export const MAX_FOCUSED_ANSWER_MS = 25_000;

@Injectable()
export class GradingService {
  readonly ruleVersion = SRS_RULE_VERSION;

  /**
   * Relative grading based on the user's own median response time:
   * - LEFT -> 1 (Again)
   * - RIGHT during cold start (< 30 swipes) -> 3 (Good)
   * - RIGHT with distraction (>= 25s) or missing time -> 3 (Good)
   * - RIGHT faster than 0.65x median (and >= 400ms) -> 4 (Easy)
   * - RIGHT slower than 1.45x median -> 2 (Hard)
   * - otherwise -> 3 (Good)
   */
  gradeFromSwipe(params: {
    swipeDir: SwipeDir;
    answerMs: number | null | undefined;
    recentRightAnswerMs: number[];
  }): SrsGrade {
    if (params.swipeDir === 'LEFT') {
      return 1;
    }

    const ms = params.answerMs;
    if (
      ms == null ||
      !Number.isFinite(ms) ||
      ms < 0 ||
      ms >= MAX_FOCUSED_ANSWER_MS
    ) {
      return 3;
    }

    const validHistory = params.recentRightAnswerMs.filter(
      (value) =>
        Number.isFinite(value) &&
        value >= MIN_CONSCIOUS_ANSWER_MS &&
        value < MAX_FOCUSED_ANSWER_MS,
    );

    if (validHistory.length < COLD_START_MIN_SWIPES) {
      return 3;
    }

    const median = this.computeMedian(validHistory);
    if (median <= 0) {
      return 3;
    }

    if (ms >= MIN_CONSCIOUS_ANSWER_MS && ms < median * 0.65) {
      return 4;
    }

    if (ms > median * 1.45) {
      return 2;
    }

    return 3;
  }

  private computeMedian(values: number[]): number {
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 0) {
      return (sorted[mid - 1] + sorted[mid]) / 2;
    }
    return sorted[mid];
  }
}
