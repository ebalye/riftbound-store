import { describe, expect, test } from "bun:test";
import { getCardImageSrcSet, getCardImageUrl } from "../card-image";

const SAMPLE_URL = "https://openrift.app/media/cards/abc123-full.webp";

describe("card-image", () => {
  test("rewrites OpenRift card URLs to requested variant", () => {
    expect(getCardImageUrl(SAMPLE_URL, "120w")).toBe(
      "https://openrift.app/media/cards/abc123-120w.webp",
    );
    expect(getCardImageUrl(SAMPLE_URL, "240w")).toBe(
      "https://openrift.app/media/cards/abc123-240w.webp",
    );
    expect(getCardImageUrl(SAMPLE_URL, "400w")).toBe(
      "https://openrift.app/media/cards/abc123-400w.webp",
    );
    expect(
      getCardImageUrl("https://openrift.app/media/cards/abc123-240w.webp", "full"),
    ).toBe(SAMPLE_URL);
  });

  test("handles empty and non-OpenRift URLs safely", () => {
    expect(getCardImageUrl(null, "240w")).toBeUndefined();
    expect(getCardImageUrl(undefined, "240w")).toBeUndefined();
    expect(getCardImageUrl("", "240w")).toBeUndefined();
    expect(getCardImageUrl("https://cdn.example.com/card.png", "240w")).toBe(
      "https://cdn.example.com/card.png",
    );
    expect(getCardImageSrcSet("https://cdn.example.com/card.png")).toBeUndefined();
  });

  test("builds responsive srcSet with 800w descriptor for full", () => {
    expect(getCardImageSrcSet(SAMPLE_URL, ["240w", "400w"])).toBe(
      "https://openrift.app/media/cards/abc123-240w.webp 240w, https://openrift.app/media/cards/abc123-400w.webp 400w",
    );
    expect(getCardImageSrcSet(SAMPLE_URL, ["240w", "400w", "full"])).toBe(
      "https://openrift.app/media/cards/abc123-240w.webp 240w, https://openrift.app/media/cards/abc123-400w.webp 400w, https://openrift.app/media/cards/abc123-full.webp 800w",
    );
  });
});
