import { useRef, useCallback } from 'react';

/**
 * Reliable cross-device double-tap / double-click handler for scripture lines.
 * - Desktop: handles native `onDoubleClick`.
 * - Mobile/Touch: detects two deliberate taps within 350ms on the same verse
 *   without triggering on scroll drags (> 12px movement).
 */
export const useDoubleTap = () => {
  const touchStartPosRef = useRef({ x: 0, y: 0 });
  const lastTapRef = useRef({ time: 0, id: null });
  const lastTouchHandledRef = useRef(0);

  const getDoubleTapHandlers = useCallback((id, onDoubleTap) => {
    return {
      onTouchStart: (e) => {
        if (e.touches && e.touches.length === 1) {
          touchStartPosRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          };
        }
      },
      onTouchEnd: (e) => {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        const touch = e.changedTouches[0];
        const dx = Math.abs(touch.clientX - touchStartPosRef.current.x);
        const dy = Math.abs(touch.clientY - touchStartPosRef.current.y);

        // Ignore scroll/swipe gestures
        if (dx > 12 || dy > 12) return;

        const now = Date.now();
        if (lastTapRef.current.id === id && now - lastTapRef.current.time < 350) {
          lastTapRef.current = { time: 0, id: null };
          lastTouchHandledRef.current = now;
          onDoubleTap();
        } else {
          lastTapRef.current = { time: now, id };
        }
      },
      onDoubleClick: (e) => {
        // Avoid duplicate trigger right after touch double-tap
        if (Date.now() - lastTouchHandledRef.current < 500) {
          return;
        }
        e.preventDefault();
        onDoubleTap();
      },
    };
  }, []);

  return { getDoubleTapHandlers };
};

export default useDoubleTap;
