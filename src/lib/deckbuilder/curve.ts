import type { DeckState } from "@/types/deck";

export const ENERGY_BUCKETS = ["0", "1", "2", "3", "4", "5", "6+"] as const;

export function computeDeckCurve(deck: DeckState) {
  const curve: Record<string, number> = {
    "0": 0,
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
    "5": 0,
    "6+": 0,
  };
  let units = 0;
  let spells = 0;
  let gear = 0;

  const allMain = [
    ...(deck.chosenChampion ? [{ card: deck.chosenChampion, quantity: 1 }] : []),
    ...deck.mainboard,
  ];

  for (const entry of allMain) {
    const e = entry.card.energy ?? 0;
    const key = e >= 6 ? "6+" : String(Math.max(0, e));
    curve[key] = (curve[key] ?? 0) + entry.quantity;
    if (entry.card.types.includes("unit")) units += entry.quantity;
    else if (entry.card.types.includes("spell")) spells += entry.quantity;
    else if (entry.card.types.includes("gear")) gear += entry.quantity;
  }

  const maxBucket = Math.max(1, ...Object.values(curve));
  return { curve, units, spells, gear, maxBucket, hasCards: allMain.length > 0 };
}
