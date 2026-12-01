import { describe, expect, it } from "bun:test";
import { parseAndImportDeckText } from "../import-deck";
import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";

function card(
  name: string,
  types: string[] = ["unit"],
  tags: string[] = [],
): CatalogCard {
  return {
    id: name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    types,
    superTypes: [],
    domains: ["fury"],
    energy: 2,
    power: null,
    might: 2,
    keywords: [],
    tags,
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
  };
}

const catalog: CatalogCard[] = [
  card("Loose Cannon", ["legend"], ["Jinx"]),
  card("Ekko, Revolutionary", ["unit"], ["Ekko"]),
  card("Brazen Buccaneer"),
  card("Targon's Peak", ["battlefield"]),
  card("Zaun Warrens", ["battlefield"]),
  card("Unlicensed Armory", ["gear"]),
];

const empty: DeckState = {
  id: "1",
  name: "Test",
  updatedAt: "",
  legend: null,
  chosenChampion: null,
  mainboard: [],
  sideboard: [],
  battlefields: [],
  runes: {},
};

describe("parseAndImportDeckText", () => {
  it("parses Legend, Champion, MainDeck, Battlefields, Runes, and Sideboard", () => {
    const sample = `
Legend:
1 Jinx, Loose Cannon

Champion:
1 Ekko, Revolutionary

MainDeck:
3 Brazen Buccaneer

Battlefields:
1 Targon's Peak
1 Zaun Warrens

Runes:
6 Fury Rune
6 Chaos Rune

Sideboard:
1 Unlicensed Armory
`;
    const { deck, unmatched } = parseAndImportDeckText(sample, catalog, empty);
    expect(unmatched).toEqual([]);
    expect(deck.legend?.name).toBe("Loose Cannon");
    expect(deck.chosenChampion?.name).toBe("Ekko, Revolutionary");
    expect(deck.mainboard[0]?.quantity).toBe(3);
    expect(deck.battlefields).toHaveLength(2);
    expect(deck.runes).toEqual({ fury: 6, chaos: 6 });
    expect(deck.sideboard[0]?.card.name).toBe("Unlicensed Armory");
  });
});
