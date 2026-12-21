import { useCallback, useRef, useState } from 'react';
import type { SwipeDirection } from '../models/study.interface';

interface UseSwipeGestureOptions {
  onSwipe: (direction: SwipeDirection) => void;
  disabled?: boolean;
}

const SWIPE_DISTANCE_THRESHOLD = 88;
const SWIPE_VELOCITY_THRESHOLD = 0.45;
const MIN_FLICK_DISTANCE = 42;
const MAX_ROTATION_DEG = 10;

export function useSwipeGesture({
  onSwipe,
  disabled = false,
}: UseSwipeGestureOptions) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startXRef = useRef(0);
  const startTimeRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const movedRef = useRef(false);

  const reset = useCallback(() => {
    setDragX(0);
    setIsDragging(false);
    pointerIdRef.current = null;
  }, []);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (disabled || event.button !== 0) return;

    const target = event.target as HTMLElement;
    if (target.closest('button')) return;

    pointerIdRef.current = event.pointerId;
    startXRef.current = event.clientX;
    startTimeRef.current = performance.now();
    movedRef.current = false;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!isDragging || pointerIdRef.current !== event.pointerId) return;

    const deltaX = event.clientX - startXRef.current;
    if (Math.abs(deltaX) > 6) {
      movedRef.current = true;
    }
    setDragX(deltaX);
  };

  const finishDrag = (event: React.PointerEvent<HTMLElement>) => {
    if (!isDragging || pointerIdRef.current !== event.pointerId) return;

    const deltaX = event.clientX - startXRef.current;
    const elapsedMs = Math.max(1, performance.now() - startTimeRef.current);
    const velocity = Math.abs(deltaX) / elapsedMs;

    const shouldCommit =
      Math.abs(deltaX) >= SWIPE_DISTANCE_THRESHOLD ||
      (Math.abs(deltaX) >= MIN_FLICK_DISTANCE &&
        velocity >= SWIPE_VELOCITY_THRESHOLD);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    reset();

    if (shouldCommit) {
      onSwipe(deltaX > 0 ? 'RIGHT' : 'LEFT');
    }
  };

  const swipeIntent: SwipeDirection | null =
    Math.abs(dragX) < 28 ? null : dragX > 0 ? 'RIGHT' : 'LEFT';

  const rotation = Math.max(
    -MAX_ROTATION_DEG,
    Math.min(MAX_ROTATION_DEG, dragX / 22),
  );

  const wasDragMove = () => movedRef.current;

  return {
    dragX,
    rotation,
    isDragging,
    swipeIntent,
    wasDragMove,
    reset,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
    },
  };
}
