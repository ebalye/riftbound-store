import type { CatalogCard, RuneDomain } from "@/types/catalog";

export interface DeckEntry {
  card: CatalogCard;
  quantity: number;
}

export type DeckVisibility = "private" | "unlisted" | "public";

export interface DeckSnapshot {
  name: string;
  legend: CatalogCard | null;
  chosenChampion: CatalogCard | null;
  mainboard: DeckEntry[];
  sideboard: DeckEntry[];
  battlefields: CatalogCard[];
  runes: Partial<Record<RuneDomain, number>>;
}

export interface DeckVersion {
  id: string;
  version: number;
  label?: string;
  createdAt: string;
  snapshot: DeckSnapshot;
}

export interface DeckMatchup {
  id: string;
  opponent: string;
  verdict: "favored" | "even" | "unfavored";
  notes: string;
}

export interface DeckMatchLog {
  id: string;
  opponent: string;
  result: "win" | "loss" | "draw";
  score?: string;
  date: string;
  notes?: string;
}

export interface DeckState {
  id: string;
  name: string;
  isPublic?: boolean;
  visibility?: DeckVisibility;
  updatedAt: string;
  legend: CatalogCard | null;
  chosenChampion: CatalogCard | null;
  mainboard: DeckEntry[];
  sideboard: DeckEntry[];
  battlefields: CatalogCard[];
  runes: Partial<Record<RuneDomain, number>>;
  guide?: string;
  versions?: DeckVersion[];
  matchups?: DeckMatchup[];
  matches?: DeckMatchLog[];
}

export interface DeckValidationResult {
  valid: boolean;
  mainCount: number;
  sideCount: number;
  runeCount: number;
  battlefieldCount: number;
  errors: string[];
}
