import type { RuneDomain } from "@/types/catalog";
import { RUNE_DOMAINS } from "../../types/catalog";
import type { DeckState } from "@/types/deck";
import type { StoreListing } from "@/types/store";

export const ENERGY_AXIS = ["0", "1", "2", "3", "4", "5", "6", "7+"] as const;
export const POWER_AXIS = ["0", "1", "2", "3", "4+"] as const;

export interface CurveBucket {
  label: string;
  total: number;
  byDomain: Partial<Record<RuneDomain | "neutral", number>>;
}

export interface DeckAnalytics {
  totalMainCards: number;
  avgEnergy: number;
  avgPower: number;
  energyCurve: CurveBucket[];
  maxEnergyCount: number;
  powerCurve: CurveBucket[];
  maxPowerCount: number;
  domainCounts: Array<{ domain: RuneDomain; count: number }>;
  totalDomainPips: number;
  typeCounts: {
    unit: number;
    spell: number;
    gear: number;
  };
  estimatedValuePhp: number;
}

export function computeDeckAnalytics(
  deck: DeckState,
  listings: StoreListing[] = [],
): DeckAnalytics {
  const allMain = [
    ...(deck.chosenChampion ? [{ card: deck.chosenChampion, quantity: 1 }] : []),
    ...deck.mainboard,
  ];

  const energyBuckets: Record<string, CurveBucket> = {};
  for (const label of ENERGY_AXIS) {
    energyBuckets[label] = { label, total: 0, byDomain: {} };
  }

  const powerBuckets: Record<string, CurveBucket> = {};
  for (const label of POWER_AXIS) {
    powerBuckets[label] = { label, total: 0, byDomain: {} };
  }

  const domainMap: Record<RuneDomain, number> = {
    fury: 0,
    calm: 0,
    mind: 0,
    body: 0,
    chaos: 0,
    order: 0,
  };

  let totalMainCards = 0;
  let energySum = 0;
  let powerSum = 0;
  let unit = 0;
  let spell = 0;
  let gear = 0;

  for (const entry of allMain) {
    const qty = entry.quantity;
    const card = entry.card;
    totalMainCards += qty;

    const energy = Math.max(0, card.energy ?? 0);
    const power = Math.max(0, card.power ?? 0);
    energySum += energy * qty;
    powerSum += power * qty;

    const primaryDomain: RuneDomain | "neutral" = card.domains[0] ?? "neutral";
    const eKey = energy >= 7 ? "7+" : String(energy);
    energyBuckets[eKey].total += qty;
    energyBuckets[eKey].byDomain[primaryDomain] =
      (energyBuckets[eKey].byDomain[primaryDomain] ?? 0) + qty;

    const pKey = power >= 4 ? "4+" : String(power);
    powerBuckets[pKey].total += qty;
    powerBuckets[pKey].byDomain[primaryDomain] =
      (powerBuckets[pKey].byDomain[primaryDomain] ?? 0) + qty;

    for (const d of card.domains) {
      domainMap[d] = (domainMap[d] ?? 0) + qty;
    }

    if (card.types.includes("unit")) unit += qty;
    else if (card.types.includes("spell")) spell += qty;
    else if (card.types.includes("gear")) gear += qty;
  }

  const energyCurve = ENERGY_AXIS.map((k) => energyBuckets[k]);
  const powerCurve = POWER_AXIS.map((k) => powerBuckets[k]);
  const maxEnergyCount = Math.max(1, ...energyCurve.map((b) => b.total));
  const maxPowerCount = Math.max(1, ...powerCurve.map((b) => b.total));

  const domainCounts = RUNE_DOMAINS.map((domain) => ({
    domain,
    count: domainMap[domain],
  })).filter((d) => d.count > 0);
  const totalDomainPips = domainCounts.reduce((s, d) => s + d.count, 0);

  // Estimated deck value from cheapest active store listing per card slug
  const cheapestBySlug = new Map<string, number>();
  for (const l of listings) {
    if (!l.is_active || l.stock_quantity <= 0) continue;
    const price = Number(l.price_php);
    const existing = cheapestBySlug.get(l.card_slug);
    if (existing === undefined || price < existing) {
      cheapestBySlug.set(l.card_slug, price);
    }
  }

  let estimatedValuePhp = 0;
  const allCardsWithQty = [
    ...(deck.legend ? [{ slug: deck.legend.slug, qty: 1 }] : []),
    ...(deck.chosenChampion ? [{ slug: deck.chosenChampion.slug, qty: 1 }] : []),
    ...deck.battlefields.map((b) => ({ slug: b.slug, qty: 1 })),
    ...deck.mainboard.map((e) => ({ slug: e.card.slug, qty: e.quantity })),
    ...deck.sideboard.map((e) => ({ slug: e.card.slug, qty: e.quantity })),
  ];
  for (const item of allCardsWithQty) {
    const price = cheapestBySlug.get(item.slug);
    if (price !== undefined) {
      estimatedValuePhp += price * item.qty;
    }
  }

  return {
    totalMainCards,
    avgEnergy: totalMainCards > 0 ? Number((energySum / totalMainCards).toFixed(1)) : 0,
    avgPower: totalMainCards > 0 ? Number((powerSum / totalMainCards).toFixed(1)) : 0,
    energyCurve,
    maxEnergyCount,
    powerCurve,
    maxPowerCount,
    domainCounts,
    totalDomainPips,
    typeCounts: { unit, spell, gear },
    estimatedValuePhp,
  };
}
