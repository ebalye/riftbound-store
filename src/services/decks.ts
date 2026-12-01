import type { DeckState } from "@/types/deck";

const DECKS_STORAGE_KEY = "riftbound_saved_decks_v1";

export function createEmptyDeck(): DeckState {
  return {
    id: crypto.randomUUID(),
    name: "New Riftbound Deck",
    updatedAt: new Date().toISOString(),
    legend: null,
    chosenChampion: null,
    mainboard: [],
    sideboard: [],
    battlefields: [],
    runes: {},
  };
}

export function listSavedDecks(): DeckState[] {
  try {
    const raw = localStorage.getItem(DECKS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DeckState[]) : [];
  } catch {
    return [];
  }
}

export function persistSavedDecks(decks: DeckState[]): void {
  try {
    localStorage.setItem(DECKS_STORAGE_KEY, JSON.stringify(decks));
  } catch {
    // Ignore storage quota errors
  }
}

export function upsertSavedDeck(deck: DeckState): DeckState[] {
  const existing = listSavedDecks();
  const updated = { ...deck, updatedAt: new Date().toISOString() };
  const idx = existing.findIndex((d) => d.id === deck.id);
  const next =
    idx >= 0
      ? existing.map((d) => (d.id === deck.id ? updated : d))
      : [updated, ...existing];
  persistSavedDecks(next);
  return next;
}

export function removeSavedDeck(id: string): DeckState[] {
  const next = listSavedDecks().filter((d) => d.id !== id);
  persistSavedDecks(next);
  return next;
}
