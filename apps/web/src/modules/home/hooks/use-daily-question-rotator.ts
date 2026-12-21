import { useCallback, useEffect, useRef, useState } from 'react';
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

export function useDailyQuestionRotator(initialPool: DailyQuestionItem[] = []) {
  const [queue, setQueue] = useState<DailyQuestionItem[]>(initialPool);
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

  useEffect(() => {
    if (initialPool.length === 0) return;
    const remaining = queue.length - activeIndex - 1;
    if (remaining <= 2) {
      setQueue((prev) => [
        ...prev,
        ...initialPool.map((item, idx) => ({
          ...item,
          id: `${item.id}-pf-${prev.length + idx}`,
        })),
      ]);
    }
  }, [activeIndex, initialPool, queue.length]);

  const rotateQuestion = useCallback(() => {
    if (queue.length <= 1) return;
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
  }, [clearTimers, queue.length]);

  const currentQuestion = queue[activeIndex] ?? initialPool[0];

  return {
    currentQuestion,
    phase,
    rotateQuestion,
  };
}
