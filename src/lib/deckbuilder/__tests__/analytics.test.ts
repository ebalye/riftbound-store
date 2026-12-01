import { describe, expect, it } from "bun:test";
import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";
import type { StoreListing } from "@/types/store";
import { computeDeckAnalytics } from "../analytics";

function makeCard(overrides: Partial<CatalogCard>): CatalogCard {
  return {
    id: overrides.slug ?? "c1",
    slug: overrides.slug ?? "c1",
    name: overrides.name ?? "Card",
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
    setId: "s1",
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

describe("computeDeckAnalytics", () => {
  it("computes avg energy, avg power, curves, domain breakdown, and estimated deck value", () => {
    const champ = makeCard({ slug: "vi", name: "Vi", types: ["champion", "unit"], domains: ["fury"], energy: 4, power: 1 });
    const spell = makeCard({ slug: "ray", name: "Hextech Ray", types: ["spell"], domains: ["chaos"], energy: 2, power: 0 });
    const deck: DeckState = {
      id: "d1",
      name: "Test",
      updatedAt: "2026-12-01T00:00:00.000Z",
      legend: null,
      chosenChampion: champ,
      mainboard: [{ card: spell, quantity: 3 }],
      sideboard: [],
      battlefields: [],
      runes: { fury: 6, chaos: 6 },
    };

    const listings: StoreListing[] = [
      {
        id: "l1",
        card_slug: "vi",
        card_name: "Vi",
        public_code: null,
        set_name: null,
        rarity: null,
        image_url: null,
        condition: "Near Mint",
        finish: "Non-Foil",
        price_php: 250,
        stock_quantity: 2,
        is_active: true,
        updated_at: "2026-12-01T00:00:00.000Z",
      },
      {
        id: "l2",
        card_slug: "ray",
        card_name: "Hextech Ray",
        public_code: null,
        set_name: null,
        rarity: null,
        image_url: null,
        condition: "Near Mint",
        finish: "Non-Foil",
        price_php: 50,
        stock_quantity: 5,
        is_active: true,
        updated_at: "2026-12-01T00:00:00.000Z",
      },
    ];

    const res = computeDeckAnalytics(deck, listings);
    expect(res.totalMainCards).toBe(4);
    expect(res.avgEnergy).toBe(2.5); // (4 + 2*3) / 4 = 2.5
    expect(res.avgPower).toBe(0.3); // (1 + 0*3) / 4 = 0.25 -> 0.3
    expect(res.estimatedValuePhp).toBe(400); // 250 + 50*3
    expect(res.typeCounts.spell).toBe(3);
  });
});
