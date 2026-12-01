import { describe, expect, it } from "bun:test";
import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";
import {
  appendDeckVersion,
  computeSnapshotDiff,
  createDeckSnapshot,
  ensureInitialVersion,
} from "../versions";

function makeCard(overrides: Partial<CatalogCard>): CatalogCard {
  return {
    id: overrides.slug ?? "card-1",
    slug: overrides.slug ?? "card-1",
    name: overrides.name ?? "Test Card",
    types: overrides.types ?? ["unit"],
    superTypes: [],
    domains: overrides.domains ?? ["fury"],
    energy: overrides.energy ?? 2,
    power: overrides.power ?? 1,
    might: overrides.might ?? 2,
    keywords: [],
    tags: [],
    maxCopiesOverride: null,
    publicCode: "OGN-001",
    shortCode: "001",
    setId: "set-1",
    setName: "Origins",
    setSlug: "origins",
    rarity: "common",
    artist: "Riot",
    description: "",
    effectText: "",
    flavorText: "",
    imageUrl: null,
  };
}

function makeDeck(): DeckState {
  const legend = makeCard({ slug: "jinx-legend", name: "Jinx, Loose Cannon", types: ["legend"], domains: ["fury", "chaos"] });
  const champ = makeCard({ slug: "jinx-champ", name: "Jinx, Rebel", types: ["champion"], domains: ["fury"] });
  const bf1 = makeCard({ slug: "zaun-warrens", name: "Zaun Warrens", types: ["battlefield"], domains: [] });
  const unitA = makeCard({ slug: "cleave", name: "Cleave", types: ["spell"], domains: ["fury"], energy: 1 });
  return {
    id: "deck-1",
    name: "Jinx Aggro",
    updatedAt: "2026-12-01T00:00:00.000Z",
    legend,
    chosenChampion: champ,
    mainboard: [{ card: unitA, quantity: 3 }],
    sideboard: [],
    battlefields: [bf1],
    runes: { fury: 6, chaos: 6 },
  };
}

describe("deck version control", () => {
  it("creates initial v1 and avoids duplicate versions when snapshot is unchanged", () => {
    const base = makeDeck();
    const v1Deck = ensureInitialVersion(base);
    expect(v1Deck.versions?.length).toBe(1);
    expect(v1Deck.versions?.[0].version).toBe(1);

    const unchanged = appendDeckVersion(v1Deck);
    expect(unchanged.versions?.length).toBe(1);
  });

  it("appends v2 when cards change and computes accurate zone-grouped diff", () => {
    const base = ensureInitialVersion(makeDeck());
    const bf2 = makeCard({ slug: "targons-peak", name: "Targon's Peak", types: ["battlefield"], domains: [] });
    const unitB = makeCard({ slug: "gust", name: "Gust", types: ["spell"], domains: ["chaos"], energy: 1 });

    const edited: DeckState = {
      ...base,
      battlefields: [...base.battlefields, bf2],
      mainboard: [
        { card: base.mainboard[0].card, quantity: 2 }, // -1 Cleave
        { card: unitB, quantity: 2 }, // +2 Gust
      ],
      runes: { fury: 7, chaos: 5 }, // +1 Fury, -1 Chaos
    };

    const withV2 = appendDeckVersion(edited, "Added Targon's Peak & Gust");
    expect(withV2.versions?.length).toBe(2);
    expect(withV2.versions?.[1].version).toBe(2);

    const diff = computeSnapshotDiff(
      withV2.versions![0].snapshot,
      withV2.versions![1].snapshot,
    );

    expect(diff.addedCount).toBe(4); // +1 Fury rune, +1 Targon's Peak, +2 Gust
    expect(diff.removedCount).toBe(2); // -1 Chaos rune, -1 Cleave
    expect(diff.byZone.map((z) => z.zone)).toEqual(["runes", "battlefields", "mainboard"]);
    expect(diff.summaryParts).toContain("BF: +1, -0");
    expect(diff.summaryParts).toContain("MAIN: +2, -1");
  });

  it("supports comparing any two snapshots in reverse (swap)", () => {
    const d1 = makeDeck();
    const s1 = createDeckSnapshot(d1);
    const bf2 = makeCard({ slug: "rakelstake", name: "Rakelstake", types: ["battlefield"], domains: [] });
    const s2 = createDeckSnapshot({ ...d1, battlefields: [...d1.battlefields, bf2] });

    const forward = computeSnapshotDiff(s1, s2);
    expect(forward.addedCount).toBe(1);
    expect(forward.removedCount).toBe(0);

    const reverse = computeSnapshotDiff(s2, s1);
    expect(reverse.addedCount).toBe(0);
    expect(reverse.removedCount).toBe(1);
  });
});
