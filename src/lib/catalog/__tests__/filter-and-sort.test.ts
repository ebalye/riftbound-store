import { describe, expect, it } from "bun:test";
import { filterAndSortCatalog } from "../filter-and-sort";
import type { CatalogCard } from "@/types/catalog";

const sampleCards: CatalogCard[] = [
  {
    id: "1",
    slug: "annie-fiery",
    name: "Annie, Fiery",
    types: ["unit"],
    superTypes: [],
    domains: ["fury"],
    energy: 3,
    power: null,
    might: 4,
    keywords: [],
    publicCode: "OGS-001/024",
    shortCode: "OGS-001",
    setId: "s1",
    setName: "Proving Grounds",
    setSlug: "OGS",
    rarity: "epic",
    artist: "Polar",
    description: "Your spells deal 1 Bonus Damage.",
    effectText: "",
    flavorText: "",
    imageUrl: null,
  },
  {
    id: "2",
    slug: "abandon",
    name: "Abandon",
    types: ["spell"],
    superTypes: [],
    domains: ["chaos"],
    energy: 2,
    power: null,
    might: null,
    keywords: [],
    publicCode: "UNL-012",
    shortCode: "UNL-012",
    setId: "s2",
    setName: "Unleashed",
    setSlug: "UNL",
    rarity: "common",
    artist: "Riot",
    description: "Discard a card to draw 2.",
    effectText: "",
    flavorText: "",
    imageUrl: null,
  },
  {
    id: "3",
    slug: "lux-radiant",
    name: "Lux, Radiant",
    types: ["unit"],
    superTypes: [],
    domains: ["order", "mind"],
    energy: 5,
    power: null,
    might: 2,
    keywords: [],
    publicCode: "OGN-050",
    shortCode: "OGN-050",
    setId: "s3",
    setName: "Origins",
    setSlug: "OGN",
    rarity: "rare",
    artist: "Riot",
    description: "Shield an ally.",
    effectText: "",
    flavorText: "",
    imageUrl: null,
  },
];

describe("filterAndSortCatalog", () => {
  it("matches card name and rules description", () => {
    const byDesc = filterAndSortCatalog(sampleCards, {
      search: "bonus damage",
      runes: [],
      sortBy: "name",
      sortDir: "asc",
    });
    expect(byDesc.map((c) => c.slug)).toEqual(["annie-fiery"]);
  });

  it("filters by multiple rune domains", () => {
    const res = filterAndSortCatalog(sampleCards, {
      search: "",
      runes: ["fury", "mind"],
      sortBy: "name",
      sortDir: "asc",
    });
    expect(res.map((c) => c.slug)).toEqual(["annie-fiery", "lux-radiant"]);
  });

  it("sorts by might asc/desc placing null values last", () => {
    const asc = filterAndSortCatalog(sampleCards, {
      search: "",
      runes: [],
      sortBy: "might",
      sortDir: "asc",
    });
    expect(asc.map((c) => c.slug)).toEqual([
      "lux-radiant",
      "annie-fiery",
      "abandon",
    ]);

    const desc = filterAndSortCatalog(sampleCards, {
      search: "",
      runes: [],
      sortBy: "might",
      sortDir: "desc",
    });
    expect(desc.map((c) => c.slug)).toEqual([
      "annie-fiery",
      "lux-radiant",
      "abandon",
    ]);
  });
});
