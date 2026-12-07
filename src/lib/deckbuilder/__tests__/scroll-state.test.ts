import { describe, expect, it } from "bun:test";
import { getScrollFadeState } from "../scroll-state";

describe("getScrollFadeState", () => {
  it("reports no overflow when content fits within container", () => {
    expect(getScrollFadeState(0, 80, 96)).toEqual({
      hasOverflow: false,
      canScrollDown: false,
      canScrollUp: false,
    });
    expect(getScrollFadeState(0, 97, 96)).toEqual({
      hasOverflow: false,
      canScrollDown: false,
      canScrollUp: false,
    });
  });

  it("reports canScrollDown at top of overflowing description", () => {
    expect(getScrollFadeState(0, 180, 96)).toEqual({
      hasOverflow: true,
      canScrollDown: true,
      canScrollUp: false,
    });
  });

  it("reports both directions while scrolled in middle", () => {
    expect(getScrollFadeState(40, 180, 96)).toEqual({
      hasOverflow: true,
      canScrollDown: true,
      canScrollUp: true,
    });
  });

  it("reports only canScrollUp when scrolled to bottom", () => {
    expect(getScrollFadeState(84, 180, 96)).toEqual({
      hasOverflow: true,
      canScrollDown: false,
      canScrollUp: true,
    });
  });

  it("handles zero clientHeight safely", () => {
    expect(getScrollFadeState(0, 120, 0)).toEqual({
      hasOverflow: false,
      canScrollDown: false,
      canScrollUp: false,
    });
  });
});
