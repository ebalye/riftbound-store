import type { CatalogCard, RuneDomain } from "@/types/catalog";
import { RUNE_DOMAINS } from "../../types/catalog";
import type { DeckSnapshot, DeckState, DeckVersion } from "@/types/deck";

export type DeckDiffZone =
  | "legend"
  | "champion"
  | "runes"
  | "battlefields"
  | "mainboard"
  | "sideboard";

export interface DiffCardEntry {
  key: string;
  name: string;
  quantity: number;
  card: CatalogCard | null;
  runeDomain?: RuneDomain;
}

export interface ZoneDiff {
  zone: DeckDiffZone;
  label: string;
  shortLabel: string;
  removed: DiffCardEntry[];
  added: DiffCardEntry[];
}

export interface DeckDiffResult {
  addedCount: number;
  removedCount: number;
  byZone: ZoneDiff[];
  summaryParts: string[];
}

export function createDeckSnapshot(deck: DeckState): DeckSnapshot {
  return {
    name: deck.name,
    legend: deck.legend,
    chosenChampion: deck.chosenChampion,
    mainboard: deck.mainboard.map((e) => ({ card: e.card, quantity: e.quantity })),
    sideboard: deck.sideboard.map((e) => ({ card: e.card, quantity: e.quantity })),
    battlefields: [...deck.battlefields],
    runes: { ...deck.runes },
  };
}

function normalizeCounts(snapshot: DeckSnapshot) {
  const main = new Map<string, { card: CatalogCard; qty: number }>();
  for (const e of snapshot.mainboard) {
    main.set(e.card.slug, { card: e.card, qty: (main.get(e.card.slug)?.qty ?? 0) + e.quantity });
  }
  const side = new Map<string, { card: CatalogCard; qty: number }>();
  for (const e of snapshot.sideboard) {
    side.set(e.card.slug, { card: e.card, qty: (side.get(e.card.slug)?.qty ?? 0) + e.quantity });
  }
  const bf = new Map<string, { card: CatalogCard; qty: number }>();
  for (const c of snapshot.battlefields) {
    bf.set(c.slug, { card: c, qty: (bf.get(c.slug)?.qty ?? 0) + 1 });
  }
  const runes = new Map<RuneDomain, number>();
  for (const d of RUNE_DOMAINS) {
    const qty = snapshot.runes[d] ?? 0;
    if (qty > 0) runes.set(d, qty);
  }
  return { main, side, bf, runes };
}

function diffCardMaps(
  fromMap: Map<string, { card: CatalogCard; qty: number }>,
  toMap: Map<string, { card: CatalogCard; qty: number }>,
): { removed: DiffCardEntry[]; added: DiffCardEntry[] } {
  const removed: DiffCardEntry[] = [];
  const added: DiffCardEntry[] = [];
  const allKeys = new Set([...fromMap.keys(), ...toMap.keys()]);

  for (const slug of allKeys) {
    const fromItem = fromMap.get(slug);
    const toItem = toMap.get(slug);
    const fromQty = fromItem?.qty ?? 0;
    const toQty = toItem?.qty ?? 0;
    const delta = toQty - fromQty;
    if (delta < 0 && fromItem) {
      removed.push({
        key: slug,
        name: fromItem.card.name,
        quantity: Math.abs(delta),
        card: fromItem.card,
      });
    } else if (delta > 0 && toItem) {
      added.push({
        key: slug,
        name: toItem.card.name,
        quantity: delta,
        card: toItem.card,
      });
    }
  }

  removed.sort((a, b) => a.name.localeCompare(b.name));
  added.sort((a, b) => a.name.localeCompare(b.name));
  return { removed, added };
}

export function computeSnapshotDiff(from: DeckSnapshot, to: DeckSnapshot): DeckDiffResult {
  const fromCounts = normalizeCounts(from);
  const toCounts = normalizeCounts(to);
  const byZone: ZoneDiff[] = [];

  // Legend
  if (from.legend?.slug !== to.legend?.slug) {
    byZone.push({
      zone: "legend",
      label: "LEGEND",
      shortLabel: "LEGEND",
      removed: from.legend
        ? [{ key: from.legend.slug, name: from.legend.name, quantity: 1, card: from.legend }]
        : [],
      added: to.legend
        ? [{ key: to.legend.slug, name: to.legend.name, quantity: 1, card: to.legend }]
        : [],
    });
  }

  // Chosen Champion
  if (from.chosenChampion?.slug !== to.chosenChampion?.slug) {
    byZone.push({
      zone: "champion",
      label: "CHAMPION",
      shortLabel: "CHAMP",
      removed: from.chosenChampion
        ? [{ key: from.chosenChampion.slug, name: from.chosenChampion.name, quantity: 1, card: from.chosenChampion }]
        : [],
      added: to.chosenChampion
        ? [{ key: to.chosenChampion.slug, name: to.chosenChampion.name, quantity: 1, card: to.chosenChampion }]
        : [],
    });
  }

  // Runes
  const runeRemoved: DiffCardEntry[] = [];
  const runeAdded: DiffCardEntry[] = [];
  for (const domain of RUNE_DOMAINS) {
    const f = fromCounts.runes.get(domain) ?? 0;
    const t = toCounts.runes.get(domain) ?? 0;
    const delta = t - f;
    const label = `${domain.charAt(0).toUpperCase()}${domain.slice(1)} Rune`;
    if (delta < 0) {
      runeRemoved.push({ key: `rune-${domain}`, name: label, quantity: Math.abs(delta), card: null, runeDomain: domain });
    } else if (delta > 0) {
      runeAdded.push({ key: `rune-${domain}`, name: label, quantity: delta, card: null, runeDomain: domain });
    }
  }
  if (runeRemoved.length > 0 || runeAdded.length > 0) {
    byZone.push({
      zone: "runes",
      label: "RUNES",
      shortLabel: "RUNE",
      removed: runeRemoved,
      added: runeAdded,
    });
  }

  // Battlefields
  const bfDiff = diffCardMaps(fromCounts.bf, toCounts.bf);
  if (bfDiff.removed.length > 0 || bfDiff.added.length > 0) {
    byZone.push({
      zone: "battlefields",
      label: "BATTLEFIELDS",
      shortLabel: "BF",
      ...bfDiff,
    });
  }

  // Mainboard
  const mainDiff = diffCardMaps(fromCounts.main, toCounts.main);
  if (mainDiff.removed.length > 0 || mainDiff.added.length > 0) {
    byZone.push({
      zone: "mainboard",
      label: "MAIN DECK",
      shortLabel: "MAIN",
      ...mainDiff,
    });
  }

  // Sideboard
  const sideDiff = diffCardMaps(fromCounts.side, toCounts.side);
  if (sideDiff.removed.length > 0 || sideDiff.added.length > 0) {
    byZone.push({
      zone: "sideboard",
      label: "SIDEBOARD",
      shortLabel: "SIDE",
      ...sideDiff,
    });
  }

  let addedCount = 0;
  let removedCount = 0;
  const summaryParts: string[] = [];

  for (const z of byZone) {
    const zAdded = z.added.reduce((s, e) => s + e.quantity, 0);
    const zRemoved = z.removed.reduce((s, e) => s + e.quantity, 0);
    addedCount += zAdded;
    removedCount += zRemoved;
    summaryParts.push(`${z.shortLabel}: +${zAdded}, -${zRemoved}`);
  }

  return { addedCount, removedCount, byZone, summaryParts };
}

export function areSnapshotsEqual(a: DeckSnapshot, b: DeckSnapshot): boolean {
  const diff = computeSnapshotDiff(a, b);
  return diff.addedCount === 0 && diff.removedCount === 0;
}

export function ensureInitialVersion(deck: DeckState): DeckState {
  if (deck.versions && deck.versions.length > 0) return deck;
  const initial: DeckVersion = {
    id: crypto.randomUUID(),
    version: 1,
    label: "Initial version",
    createdAt: deck.updatedAt || new Date().toISOString(),
    snapshot: createDeckSnapshot(deck),
  };
  return { ...deck, versions: [initial] };
}

export function appendDeckVersion(deck: DeckState, label?: string): DeckState {
  const base = ensureInitialVersion(deck);
  const versions = base.versions ?? [];
  const latest = versions[versions.length - 1];
  const currentSnapshot = createDeckSnapshot(base);

  if (latest && areSnapshotsEqual(latest.snapshot, currentSnapshot)) {
    return base;
  }

  const nextNum = (latest?.version ?? 0) + 1;
  const nextVersion: DeckVersion = {
    id: crypto.randomUUID(),
    version: nextNum,
    label: label?.trim() || "Current Version",
    createdAt: new Date().toISOString(),
    snapshot: currentSnapshot,
  };

  return {
    ...base,
    versions: [...versions, nextVersion],
  };
}
