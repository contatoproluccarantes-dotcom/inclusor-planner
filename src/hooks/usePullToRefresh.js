import { useRef, useState, useEffect } from "react";

/**
 * Lightweight pull-to-refresh hook for mobile.
 * Listens to window touch events — triggers `onRefresh` when the user
 * pulls down at the top of the page past `threshold` pixels.
 *
 * Returns { pullDistance, refreshing } for rendering a visual indicator.
 */
export function usePullToRefresh(onRefresh, { threshold = 70, maxPull = 100 } = {}) {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const startY = useRef(0);
  const pulling = useRef(false);
  const currentPull = useRef(0);
  const onRefreshRef = useRef(onRefresh);
  const refreshingRef = useRef(false);

  useEffect(() => { onRefreshRef.current = onRefresh; }, [onRefresh]);
  useEffect(() => { refreshingRef.current = refreshing; }, [refreshing]);

  useEffect(() => {
    const onTouchStart = (e) => {
      if (window.scrollY <= 0 && !refreshingRef.current) {
        startY.current = e.touches[0].clientY;
        pulling.current = true;
      } else {
        pulling.current = false;
      }
    };

    const onTouchMove = (e) => {
      if (!pulling.current || refreshingRef.current) return;
      const diff = e.touches[0].clientY - startY.current;
      if (diff > 0) {
        currentPull.current = Math.min(maxPull, diff * 0.5);
        // Only update state once the pull is noticeable. This avoids re-renders
        // from micro-movements during taps, which can disrupt click events on
        // interactive elements near the top of the page (e.g. the hamburger menu).
        if (currentPull.current > 3) {
          setPullDistance(currentPull.current);
        }
      } else {
        currentPull.current = 0;
        setPullDistance(0);
      }
    };

    const onTouchEnd = async () => {
      if (!pulling.current) return;
      pulling.current = false;
      if (currentPull.current >= threshold) {
        setRefreshing(true);
        refreshingRef.current = true;
        setPullDistance(threshold);
        try {
          await onRefreshRef.current();
        } finally {
          setRefreshing(false);
          refreshingRef.current = false;
          setPullDistance(0);
          currentPull.current = 0;
        }
      } else {
        setPullDistance(0);
        currentPull.current = 0;
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [threshold, maxPull]);

  return { pullDistance, refreshing };
}