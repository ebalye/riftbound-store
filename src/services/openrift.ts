import type { CatalogCard, OpenRiftSet, RuneDomain } from "@/types/catalog";

interface RawCard {
  slug: string;
  name: string;
  types?: string[];
  superTypes?: string[];
  domains?: string[];
  might?: number | null;
  energy?: number | null;
  power?: number | null;
  keywords?: string[];
  tags?: string[];
  maxCopiesOverride?: number | null;
}

interface RawPrinting {
  cardId: string;
  setId: string;
  shortCode?: string;
  publicCode?: string;
  rarity?: string;
  artist?: string;
  printedRulesText?: string | null;
  printedEffectText?: string | null;
  flavorText?: string | null;
  language?: string;
  canonicalRank?: number;
  images?: Array<{ imageId: string }>;
}

interface RawCatalogResponse {
  sets: OpenRiftSet[];
  cards: Record<string, RawCard>;
  printings: Record<string, RawPrinting>;
}

const CATALOG_URL = "https://openrift.app/api/v1/catalog";
const CACHE_KEY = "riftbound_openrift_catalog_v2";
const CACHE_TTL_MS = 1000 * 60 * 60 * 6;

let memoryCache: { cards: CatalogCard[]; fetchedAt: number } | null = null;
let inflightPromise: Promise<CatalogCard[]> | null = null;

function pickPrimaryPrintings(
  printings: Record<string, RawPrinting>,
): Map<string, RawPrinting> {
  const bestByCard = new Map<string, RawPrinting>();
  for (const printing of Object.values(printings)) {
    const existing = bestByCard.get(printing.cardId);
    const isEn = printing.language === "EN";
    const existingIsEn = existing?.language === "EN";
    if (!existing) {
      bestByCard.set(printing.cardId, printing);
      continue;
    }
    if (isEn && !existingIsEn) {
      bestByCard.set(printing.cardId, printing);
      continue;
    }
    if (isEn === existingIsEn) {
      const rank = printing.canonicalRank ?? 999;
      const existingRank = existing.canonicalRank ?? 999;
      if (rank < existingRank) {
        bestByCard.set(printing.cardId, printing);
      }
    }
  }
  return bestByCard;
}

function enrichCatalog(raw: RawCatalogResponse): CatalogCard[] {
  const setMap = new Map(raw.sets.map((s) => [s.id, s]));
  const primaryPrintings = pickPrimaryPrintings(raw.printings);
  const result: CatalogCard[] = [];

  for (const [id, card] of Object.entries(raw.cards)) {
    const p = primaryPrintings.get(id);
    const set = p ? setMap.get(p.setId) : undefined;
    const imageId = p?.images?.[0]?.imageId;
    result.push({
      id,
      slug: card.slug,
      name: card.name,
      types: card.types ?? [],
      superTypes: card.superTypes ?? [],
      domains: (card.domains ?? []) as RuneDomain[],
      energy: card.energy ?? null,
      power: card.power ?? null,
      might: card.might ?? null,
      keywords: card.keywords ?? [],
      tags: card.tags ?? [],
      maxCopiesOverride: card.maxCopiesOverride ?? null,
      publicCode: p?.publicCode ?? p?.shortCode ?? "",
      shortCode: p?.shortCode ?? "",
      setId: p?.setId ?? "",
      setName: set?.name ?? "",
      setSlug: set?.slug ?? "",
      rarity: p?.rarity ?? "common",
      artist: p?.artist ?? "",
      description: p?.printedRulesText ?? "",
      effectText: p?.printedEffectText ?? "",
      flavorText: p?.flavorText ?? "",
      imageUrl: imageId
        ? `https://openrift.app/media/cards/${imageId}-full.webp`
        : null,
    });
  }
  return result.sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchOpenRiftCatalog(): Promise<CatalogCard[]> {
  const now = Date.now();
  if (memoryCache && now - memoryCache.fetchedAt < CACHE_TTL_MS) {
    return memoryCache.cards;
  }
  try {
    const rawCached = localStorage.getItem(CACHE_KEY);
    if (rawCached) {
      const parsed = JSON.parse(rawCached) as {
        cards: CatalogCard[];
        fetchedAt: number;
      };
      if (now - parsed.fetchedAt < CACHE_TTL_MS && parsed.cards.length > 0) {
        memoryCache = parsed;
        return parsed.cards;
      }
    }
  } catch {
    // Ignore localStorage read errors
  }
  if (!inflightPromise) {
    inflightPromise = fetch(CATALOG_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`OpenRift API error: ${res.status}`);
        return res.json() as Promise<RawCatalogResponse>;
      })
      .then((raw) => {
        const cards = enrichCatalog(raw);
        memoryCache = { cards, fetchedAt: Date.now() };
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(memoryCache));
        } catch {
          // Ignore quota exceeded
        }
        return cards;
      })
      .finally(() => {
        inflightPromise = null;
      });
  }
  return inflightPromise;
}
