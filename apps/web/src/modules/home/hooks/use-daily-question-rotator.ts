import { useCallback, useEffect, useRef, useState } from 'react';
import { PREFETCHED_DAILY_QUESTIONS } from '../helpers/home.mock';
import type {
  DailyQuestionItem,
  MascotAnimationPhase,
} from '../models/home.interface';

const ERASE_DURATION_MS = 150;
const WRITE_DURATION_MS = 200;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function useDailyQuestionRotator(
  initialPool: DailyQuestionItem[] = PREFETCHED_DAILY_QUESTIONS,
) {
  const pool = initialPool.length > 0 ? initialPool : PREFETCHED_DAILY_QUESTIONS;
  const [queue, setQueue] = useState<DailyQuestionItem[]>(pool);
  const [activeIndex, setActiveIndex] = useState(0);
  const [phase, setPhase] = useState<MascotAnimationPhase>('idle');

  const eraseTimerRef = useRef<number | null>(null);
  const writeTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (eraseTimerRef.current !== null) {
      window.clearTimeout(eraseTimerRef.current);
      eraseTimerRef.current = null;
    }
    if (writeTimerRef.current !== null) {
      window.clearTimeout(writeTimerRef.current);
      writeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Keep a warm prefetched buffer ahead of the cursor
  useEffect(() => {
    const remaining = queue.length - activeIndex - 1;
    if (remaining <= 2) {
      setQueue((prev) => [
        ...prev,
        ...pool.map((item, idx) => ({
          ...item,
          id: `${item.id}-pf-${prev.length + idx}`,
        })),
      ]);
    }
  }, [activeIndex, pool, queue.length]);

  const rotateQuestion = useCallback(() => {
    clearTimers();

    if (prefersReducedMotion()) {
      setActiveIndex((prev) => prev + 1);
      setPhase('idle');
      return;
    }

    setPhase('erasing');

    eraseTimerRef.current = window.setTimeout(() => {
      setActiveIndex((prev) => prev + 1);
      setPhase('writing');

      writeTimerRef.current = window.setTimeout(() => {
        setPhase('idle');
      }, WRITE_DURATION_MS);
    }, ERASE_DURATION_MS);
  }, [clearTimers]);

  const currentQuestion = queue[activeIndex] ?? pool[0];

  return {
    currentQuestion,
    phase,
    rotateQuestion,
  };
}
