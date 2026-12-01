import type { CatalogCard, RuneDomain } from "@/types/catalog";
import type { DeckEntry, DeckState } from "@/types/deck";
import { RUNE_DOMAINS } from "../../types/catalog";

type Section =
  | "legend"
  | "champion"
  | "mainboard"
  | "battlefields"
  | "runes"
  | "sideboard";

function normalize(name: string): string {
  return name
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function detectSection(line: string): Section | null {
  const key = line.toLowerCase().replace(/[:\s]/g, "");
  if (key === "legend") return "legend";
  if (key === "champion" || key === "chosenchampion") return "champion";
  if (key === "maindeck" || key === "mainboard" || key === "main") {
    return "mainboard";
  }
  if (key === "battlefields" || key === "battlefield") return "battlefields";
  if (key === "runes" || key === "rune") return "runes";
  if (key === "sideboard" || key === "side") return "sideboard";
  return null;
}

function findCardByName(
  query: string,
  cards: CatalogCard[],
  preferredType?: string,
): CatalogCard | null {
  const target = normalize(query);
  const pool = preferredType
    ? cards.filter((c) => c.types.includes(preferredType))
    : cards;

  const exact = pool.find((c) => normalize(c.name) === target);
  if (exact) return exact;

  if (preferredType === "legend") {
    const byTagAndTitle = pool.find((c) => {
      const n = normalize(c.name);
      const tag = (c.tags ?? [])[0]?.toLowerCase() ?? "";
      return target.includes(n) && (!tag || target.includes(tag));
    });
    if (byTagAndTitle) return byTagAndTitle;
  }

  return (
    pool.find((c) => normalize(c.name).includes(target)) ??
    cards.find((c) => normalize(c.name) === target) ??
    null
  );
}

export function parseAndImportDeckText(
  text: string,
  allCards: CatalogCard[],
  baseDeck: DeckState,
): { deck: DeckState; unmatched: string[] } {
  const next: DeckState = {
    ...baseDeck,
    updatedAt: new Date().toISOString(),
    legend: null,
    chosenChampion: null,
    mainboard: [],
    sideboard: [],
    battlefields: [],
    runes: {},
  };
  const unmatched: string[] = [];
  let section: Section = "mainboard";

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const detected = detectSection(line);
    if (detected) {
      section = detected;
      continue;
    }

    const match = line.match(/^(\d+)x?\s+(.+)$/i);
    const qty = match ? Number(match[1]) : 1;
    const cardName = (match ? match[2] : line).trim();

    if (section === "runes") {
      const domain = RUNE_DOMAINS.find((d) =>
        cardName.toLowerCase().includes(d),
      ) as RuneDomain | undefined;
      if (domain) {
        next.runes[domain] = (next.runes[domain] ?? 0) + qty;
      } else {
        unmatched.push(cardName);
      }
      continue;
    }

    const preferredType =
      section === "legend"
        ? "legend"
        : section === "battlefields"
          ? "battlefield"
          : undefined;

    const card = findCardByName(cardName, allCards, preferredType);
    if (!card) {
      unmatched.push(cardName);
      continue;
    }

    if (section === "legend") {
      next.legend = card;
    } else if (section === "champion") {
      next.chosenChampion = card;
    } else if (section === "battlefields") {
      if (!next.battlefields.some((b) => b.slug === card.slug)) {
        next.battlefields.push(card);
      }
    } else {
      const targetList: DeckEntry[] = next[section];
      const existing = targetList.find((e) => e.card.slug === card.slug);
      if (existing) existing.quantity += qty;
      else targetList.push({ card, quantity: qty });
    }
  }

  return { deck: next, unmatched };
}
