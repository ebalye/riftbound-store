import type { CatalogCard, RuneDomain } from "@/types/catalog";
import type { DeckState, DeckValidationResult } from "@/types/deck";

export const MAIN_DECK_SIZE = 40; // 1 Chosen Champion + 39 mainboard cards
export const RUNE_DECK_SIZE = 12;
export const BATTLEFIELD_COUNT = 3;
export const MAX_SIDEBOARD_SIZE = 8;
export const DEFAULT_MAX_COPIES = 3;

export function getLegendChampionTag(legend: CatalogCard): string | null {
  return (legend.tags ?? [])[0]?.toLowerCase() ?? null;
}

export function isChampionMatchingLegend(
  champion: CatalogCard,
  legend: CatalogCard,
): boolean {
  if (!(champion.superTypes ?? []).includes("champion")) return false;
  if (!isWithinDomains(champion, legend.domains ?? [])) return false;

  const legendTag = getLegendChampionTag(legend);
  if (legendTag) {
    return (champion.tags ?? []).some((t) => t.toLowerCase() === legendTag);
  }
  const legendBase = legend.name.split(",")[0]?.trim().toLowerCase() ?? "";
  return champion.name.toLowerCase().startsWith(legendBase);
}

export function getMatchingChampionsForLegend(
  cards: CatalogCard[],
  legend: CatalogCard | null,
): CatalogCard[] {
  if (!legend) return [];
  return cards.filter((c) => isChampionMatchingLegend(c, legend));
}

export function isWithinDomains(
  card: CatalogCard,
  allowedDomains: RuneDomain[],
): boolean {
  const nonColorless = card.domains.filter(
    (d) => (d as string) !== "colorless",
  );
  return nonColorless.every((d) => allowedDomains.includes(d));
}

export function isCardLegalForMainOrSide(
  card: CatalogCard,
  legend: CatalogCard | null,
): boolean {
  if (!legend) return false;
  if (card.superTypes.includes("token")) return false;
  const isMainType =
    card.types.includes("unit") ||
    card.types.includes("spell") ||
    card.types.includes("gear");
  if (!isMainType) return false;
  if (!isWithinDomains(card, legend.domains)) return false;

  if (card.superTypes.includes("signature")) {
    const legendTag = getLegendChampionTag(legend);
    if (
      legendTag &&
      !(card.tags ?? []).some((t) => t.toLowerCase() === legendTag)
    ) {
      return false;
    }
  }
  return true;
}

export function getCombinedCardCount(deck: DeckState, slug: string): number {
  const champCount = deck.chosenChampion?.slug === slug ? 1 : 0;
  const main =
    deck.mainboard.find((e) => e.card.slug === slug)?.quantity ?? 0;
  const side =
    deck.sideboard.find((e) => e.card.slug === slug)?.quantity ?? 0;
  return champCount + main + side;
}

export function getMaxCopies(card: CatalogCard): number {
  return card.maxCopiesOverride ?? DEFAULT_MAX_COPIES;
}

export function validateDeck(deck: DeckState): DeckValidationResult {
  const errors: string[] = [];
  const mainCount =
    (deck.chosenChampion ? 1 : 0) +
    deck.mainboard.reduce((sum, e) => sum + e.quantity, 0);
  const sideCount = deck.sideboard.reduce((sum, e) => sum + e.quantity, 0);
  const runeCount = Object.values(deck.runes).reduce(
    (sum, n) => sum + (n ?? 0),
    0,
  );
  const battlefieldCount = deck.battlefields.length;

  if (!deck.legend) errors.push("Select 1 Legend.");
  if (!deck.chosenChampion) {
    errors.push("Select 1 Chosen Champion matching your Legend.");
  } else if (
    deck.legend &&
    !isChampionMatchingLegend(deck.chosenChampion, deck.legend)
  ) {
    errors.push("Chosen Champion must share the same name/tag as your Legend.");
  }

  if (mainCount !== MAIN_DECK_SIZE) {
    errors.push(
      `Main Deck must be ${MAIN_DECK_SIZE} cards (currently ${mainCount}).`,
    );
  }
  if (sideCount > MAX_SIDEBOARD_SIZE) {
    errors.push(
      `Sideboard cannot exceed ${MAX_SIDEBOARD_SIZE} cards (currently ${sideCount}).`,
    );
  }
  if (runeCount !== RUNE_DECK_SIZE) {
    errors.push(
      `Rune Deck must be ${RUNE_DECK_SIZE} runes (currently ${runeCount}).`,
    );
  }
  if (battlefieldCount !== BATTLEFIELD_COUNT) {
    errors.push(
      `Select ${BATTLEFIELD_COUNT} distinct Battlefields (currently ${battlefieldCount}).`,
    );
  }

  return {
    valid: errors.length === 0,
    mainCount,
    sideCount,
    runeCount,
    battlefieldCount,
    errors,
  };
}
