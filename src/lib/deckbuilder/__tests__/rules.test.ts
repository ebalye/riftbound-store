import { describe, expect, it } from "bun:test";
import {
  getMatchingChampionsForLegend,
  isCardLegalForMainOrSide,
  validateDeck,
} from "../rules";
import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";

function makeCard(overrides: Partial<CatalogCard>): CatalogCard {
  return {
    id: "id",
    slug: "slug",
    name: "Card",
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
    ...overrides,
  };
}

const ahriLegend = makeCard({
  slug: "ahri-legend",
  name: "Nine-Tailed Fox",
  types: ["legend"],
  domains: ["calm", "mind"],
  tags: ["Ahri"],
});

const ahriChamp = makeCard({
  slug: "ahri-alluring",
  name: "Ahri, Alluring",
  types: ["unit"],
  superTypes: ["champion"],
  domains: ["calm"],
  tags: ["Ahri"],
});

const annieChamp = makeCard({
  slug: "annie-fiery",
  name: "Annie, Fiery",
  types: ["unit"],
  superTypes: ["champion"],
  domains: ["fury"],
  tags: ["Annie"],
});

describe("Riftbound deckbuilder rules", () => {
  it("matches only champions sharing the legend's champion tag and domains", () => {
    const matches = getMatchingChampionsForLegend(
      [ahriChamp, annieChamp],
      ahriLegend,
    );
    expect(matches.map((c) => c.slug)).toEqual(["ahri-alluring"]);
  });

  it("filters main/sideboard cards by legend domain identity", () => {
    const calmSpell = makeCard({
      slug: "calm-spell",
      types: ["spell"],
      domains: ["calm"],
    });
    const furyUnit = makeCard({
      slug: "fury-unit",
      types: ["unit"],
      domains: ["fury"],
    });
    expect(isCardLegalForMainOrSide(calmSpell, ahriLegend)).toBe(true);
    expect(isCardLegalForMainOrSide(furyUnit, ahriLegend)).toBe(false);
  });

  it("validates 40-card main deck, 12 runes, and 3 battlefields", () => {
    const filler = makeCard({ slug: "filler", domains: ["calm"] });
    const deck: DeckState = {
      name: "Test",
      legend: ahriLegend,
      chosenChampion: ahriChamp,
      mainboard: [{ card: filler, quantity: 39 }],
      sideboard: [],
      battlefields: [
        makeCard({ slug: "bf1", types: ["battlefield"], domains: [] }),
        makeCard({ slug: "bf2", types: ["battlefield"], domains: [] }),
        makeCard({ slug: "bf3", types: ["battlefield"], domains: [] }),
      ],
      runes: { calm: 6, mind: 6 },
    };
    const res = validateDeck(deck);
    expect(res.valid).toBe(true);
    expect(res.mainCount).toBe(40);
    expect(res.runeCount).toBe(12);
    expect(res.battlefieldCount).toBe(3);
  });
});
