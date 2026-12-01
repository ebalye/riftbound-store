import type { CatalogCard, RuneDomain } from "@/types/catalog";

export interface DeckEntry {
  card: CatalogCard;
  quantity: number;
}

export interface DeckState {
  id: string;
  name: string;
  isPublic?: boolean;
  updatedAt: string;
  legend: CatalogCard | null;
  chosenChampion: CatalogCard | null;
  mainboard: DeckEntry[];
  sideboard: DeckEntry[];
  battlefields: CatalogCard[];
  runes: Partial<Record<RuneDomain, number>>;
}

export interface DeckValidationResult {
  valid: boolean;
  mainCount: number;
  sideCount: number;
  runeCount: number;
  battlefieldCount: number;
  errors: string[];
}
