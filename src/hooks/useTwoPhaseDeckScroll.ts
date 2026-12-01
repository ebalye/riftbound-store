import { useCallback, useRef, useState, type WheelEvent } from "react";

const TRANSITION_COOLDOWN_MS = 260;

export function useTwoPhaseDeckScroll() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const transitionLockUntilRef = useRef(0);
  const [compact, setCompact] = useState(false);

  const handleLeftWheel = useCallback(
    (e: WheelEvent<HTMLDivElement>) => {
      const now = Date.now();
      if (now < transitionLockUntilRef.current) {
        if (!compact) e.preventDefault();
        return;
      }

      if (!compact && e.deltaY > 10) {
        e.preventDefault();
        transitionLockUntilRef.current = now + TRANSITION_COOLDOWN_MS;
        setCompact(true);
        return;
      }

      const scrollTop = scrollerRef.current?.scrollTop ?? 0;
      if (compact && scrollTop <= 0 && e.deltaY < -10) {
        e.preventDefault();
        transitionLockUntilRef.current = now + TRANSITION_COOLDOWN_MS;
        setCompact(false);
      }
    },
    [compact],
  );

  const handlePickerScroll = useCallback(() => {
    const scrollTop = scrollerRef.current?.scrollTop ?? 0;
    if (!compact && scrollTop > 8) {
      setCompact(true);
    }
  }, [compact]);

  return {
    compact,
    setCompact,
    scrollerRef,
    handleLeftWheel,
    handlePickerScroll,
  };
}
