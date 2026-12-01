export type RuneDomain =
  | "fury"
  | "calm"
  | "mind"
  | "body"
  | "chaos"
  | "order";

export const RUNE_DOMAINS: RuneDomain[] = [
  "fury",
  "calm",
  "mind",
  "body",
  "chaos",
  "order",
];

export interface OpenRiftSet {
  id: string;
  slug: string;
  name: string;
  setType: string;
}

export interface CatalogCard {
  id: string;
  slug: string;
  name: string;
  types: string[];
  superTypes: string[];
  domains: RuneDomain[];
  energy: number | null;
  power: number | null;
  might: number | null;
  keywords: string[];
  tags: string[];
  maxCopiesOverride: number | null;
  publicCode: string;
  shortCode: string;
  setId: string;
  setName: string;
  setSlug: string;
  rarity: string;
  artist: string;
  description: string;
  effectText: string;
  flavorText: string;
  imageUrl: string | null;
}

export type CatalogSortField = "name" | "energy" | "might";
export type SortDirection = "asc" | "desc";

export interface CatalogQueryState {
  search: string;
  runes: RuneDomain[];
  sortBy: CatalogSortField;
  sortDir: SortDirection;
  onlyForSale?: boolean;
}
