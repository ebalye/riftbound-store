import { describe, expect, it } from "bun:test";
import { computeMissingDeckPurchases } from "../buy-missing";
import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";
import type { StoreListing } from "@/types/store";

const card = (slug: string, name: string): CatalogCard => ({
  id: slug,
  slug,
  name,
  types: ["unit"],
  superTypes: [],
  domains: ["fury"],
  energy: 2,
  power: null,
  might: 2,
  keywords: [],
  tags: [],
  maxCopiesOverride: null,
  publicCode: "OGN-001",
  shortCode: "OGN-001",
  setId: "s1",
  setName: "Origins",
  setSlug: "OGN",
  rarity: "common",
  artist: "Riot",
  description: "",
  effectText: "",
  flavorText: "",
  imageUrl: null,
});

const listing = (
  id: string,
  slug: string,
  price: number,
  stock: number,
): StoreListing => ({
  id,
  card_id: slug,
  card_slug: slug,
  card_name: slug,
  public_code: "OGN-001",
  set_id: "s1",
  domains: ["fury"],
  energy: 2,
  might: 2,
  rarity: "common",
  image_url: null,
  condition: "Near Mint",
  finish: "Non-Foil",
  price_php: price,
  compare_at_price_php: null,
  stock_quantity: stock,
  is_active: true,
  notes: null,
  created_at: "",
  updated_at: "",
});

describe("computeMissingDeckPurchases", () => {
  it("subtracts owned cards and picks cheapest active store listings", () => {
    const deck: DeckState = {
      id: "d1",
      name: "Test",
      updatedAt: "",
      legend: null,
      chosenChampion: null,
      mainboard: [
        { card: card("brazen", "Brazen"), quantity: 3 },
        { card: card("missing", "Missing"), quantity: 1 },
      ],
      sideboard: [],
      battlefields: [],
      runes: {},
    };
    const owned = new Map([["brazen", 1]]);
    const listings = [
      listing("l1", "brazen", 100, 1),
      listing("l2", "brazen", 50, 1),
    ];

    const res = computeMissingDeckPurchases(deck, listings, owned);
    expect(res.totalCardsAdded).toBe(2);
    expect(res.totalPhp).toBe(150);
    expect(res.outOfStockNames).toEqual(["Missing"]);
  });
});
