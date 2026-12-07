import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { CardRulesText } from "@/components/cards/CardRulesText";
import {
  getScrollFadeState,
  type ScrollFadeState,
} from "@/lib/deckbuilder/scroll-state";

interface ScrollableCardDescriptionProps {
  text: string;
  active?: boolean;
  maxHeightClass?: string;
  textClassName?: string;
  fadeFromClass?: string;
  className?: string;
  onBodyClick?: () => void;
}

const EMPTY_FADE: ScrollFadeState = {
  hasOverflow: false,
  canScrollDown: false,
  canScrollUp: false,
};

/**
 * Scrollable container for card rules text inside hover overlays.
 * Prevents scroll chaining to parent grids and shows a subtle bottom fade
 * when additional text is available below.
 */
export function ScrollableCardDescription({
  text,
  active,
  maxHeightClass = "max-h-24",
  textClassName = "text-[10px] leading-snug",
  fadeFromClass = "from-[#09090B]",
  className = "",
  onBodyClick,
}: ScrollableCardDescriptionProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [fade, setFade] = useState<ScrollFadeState>(EMPTY_FADE);

  const syncFade = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const next = getScrollFadeState(el.scrollTop, el.scrollHeight, el.clientHeight);
    setFade((prev) =>
      prev.hasOverflow === next.hasOverflow &&
      prev.canScrollDown === next.canScrollDown &&
      prev.canScrollUp === next.canScrollUp
        ? prev
        : next,
    );
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    if (active === false) {
      el.scrollTop = 0;
    }

    syncFade();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncFade);
    observer.observe(el);
    return () => observer.disconnect();
  }, [active, text, syncFade]);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Ignore clicks on the vertical scrollbar gutter so dragging/clicking it
    // does not accidentally trigger the card action.
    if (el.scrollHeight > el.clientHeight && e.clientX - rect.left >= el.clientWidth) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onBodyClick?.();
  };

  const pointerClass =
    active === undefined
      ? "pointer-events-none group-hover:pointer-events-auto group-focus-visible:pointer-events-auto"
      : active
        ? "pointer-events-auto"
        : "pointer-events-none";

  return (
    <div className={`relative ${className}`}>
      <div
        ref={scrollRef}
        onScroll={syncFade}
        onClick={handleClick}
        onMouseLeave={() => {
          if (active === undefined && scrollRef.current) {
            scrollRef.current.scrollTop = 0;
            syncFade();
          }
        }}
        data-scrollable={fade.hasOverflow ? "true" : undefined}
        className={`card-desc-scroll overflow-y-auto overscroll-y-contain pr-1 ${maxHeightClass} ${pointerClass}`}
      >
        <CardRulesText text={text} className={textClassName} />
      </div>
      {fade.canScrollDown && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t ${fadeFromClass} to-transparent`}
        />
      )}
    </div>
  );
}
