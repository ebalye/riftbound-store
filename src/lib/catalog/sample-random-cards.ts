import type { CatalogCard } from "@/types/catalog";

export function sampleRandomCards(
  cards: CatalogCard[],
  count: number,
  seed?: number,
): CatalogCard[] {
  const pool = cards.filter((c) => Boolean(c.imageUrl));
  if (pool.length <= count) return pool;

  const copy = [...pool];
  let s = seed ?? Math.floor(Math.random() * 1_000_000);
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
