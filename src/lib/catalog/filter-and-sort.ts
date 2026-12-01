import type { CatalogCard, CatalogQueryState } from "@/types/catalog";

function compareNullableStat(
  a: number | null,
  b: number | null,
  dir: "asc" | "desc",
): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return dir === "asc" ? a - b : b - a;
}

export function filterAndSortCatalog(
  cards: CatalogCard[],
  query: CatalogQueryState,
  sellingSlugs?: Set<string>,
): CatalogCard[] {
  const term = query.search.trim().toLowerCase();

  const filtered = cards.filter((card) => {
    if (query.onlyForSale && sellingSlugs && !sellingSlugs.has(card.slug)) {
      return false;
    }
    if (query.runes.length > 0) {
      const hasMatchingRune = query.runes.some((rune) =>
        card.domains.includes(rune),
      );
      if (!hasMatchingRune) return false;
    }
    if (term.length > 0) {
      const matchesName = card.name.toLowerCase().includes(term);
      const matchesDesc = card.description.toLowerCase().includes(term);
      const matchesEffect = card.effectText.toLowerCase().includes(term);
      const matchesCode = card.publicCode.toLowerCase().includes(term);
      if (!matchesName && !matchesDesc && !matchesEffect && !matchesCode) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (query.sortBy === "energy") {
      const cmp = compareNullableStat(a.energy, b.energy, query.sortDir);
      return cmp !== 0 ? cmp : a.name.localeCompare(b.name);
    }
    if (query.sortBy === "might") {
      const cmp = compareNullableStat(a.might, b.might, query.sortDir);
      return cmp !== 0 ? cmp : a.name.localeCompare(b.name);
    }
    const cmp = a.name.localeCompare(b.name);
    return query.sortDir === "asc" ? cmp : -cmp;
  });
}
