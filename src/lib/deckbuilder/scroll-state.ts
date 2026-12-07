export interface ScrollFadeState {
  hasOverflow: boolean;
  canScrollDown: boolean;
  canScrollUp: boolean;
}

const SCROLL_EPSILON = 2;

/**
 * Computes whether a scrollable card description has vertical overflow
 * and whether more content exists above or below the current scroll offset.
 */
export function getScrollFadeState(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number,
): ScrollFadeState {
  if (clientHeight <= 0 || scrollHeight <= clientHeight + SCROLL_EPSILON) {
    return { hasOverflow: false, canScrollDown: false, canScrollUp: false };
  }
  const canScrollUp = scrollTop > SCROLL_EPSILON;
  const canScrollDown = scrollTop + clientHeight < scrollHeight - SCROLL_EPSILON;
  return { hasOverflow: true, canScrollDown, canScrollUp };
}
