import { describe, expect, it } from "bun:test";
import { matchScannedTextToCards } from "../match-scanned-card";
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
    description: "",
    effectText: "",
    flavorText: "",
    imageUrl: null,
  },
  {
    id: "2",
    slug: "lux-radiant",
    name: "Lux, Radiant",
    types: ["unit"],
    superTypes: [],
    domains: ["order"],
    energy: 5,
    power: null,
    might: 2,
    keywords: [],
    publicCode: "OGN-050/200",
    shortCode: "OGN-050",
    setId: "s2",
    setName: "Origins",
    setSlug: "OGN",
    rarity: "rare",
    artist: "Riot",
    description: "",
    effectText: "",
    flavorText: "",
    imageUrl: null,
  },
];

describe("matchScannedTextToCards", () => {
  it("matches exact card code from noisy OCR output", () => {
    const res = matchScannedTextToCards("Some noise OGS-001/024 EN", sampleCards);
    expect(res[0]?.slug).toBe("annie-fiery");
  });

  it("matches card name when code is unreadable", () => {
    const res = matchScannedTextToCards("LUX RADIANT\nUNIT", sampleCards);
    expect(res[0]?.slug).toBe("lux-radiant");
  });
});
