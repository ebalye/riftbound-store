import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import type { DeckState } from "@/types/deck";

interface CloudDeckRow {
  id: string;
  user_id: string;
  name: string;
  is_public: boolean;
  deck_data: DeckState;
  updated_at: string;
}

export async function fetchUserCloudDecks(userId: string): Promise<DeckState[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("decks")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  if (error) return [];
  return ((data ?? []) as CloudDeckRow[]).map((row) => ({
    ...row.deck_data,
    id: row.id,
    name: row.name,
    isPublic: row.is_public,
    updatedAt: row.updated_at,
  }));
}

export async function fetchPublicDeckById(
  id: string,
): Promise<DeckState | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from("decks")
    .select("*")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  const row = data as CloudDeckRow;
  return {
    ...row.deck_data,
    id: row.id,
    name: row.name,
    isPublic: row.is_public,
    updatedAt: row.updated_at,
  };
}

export async function upsertCloudDeck(
  userId: string,
  deck: DeckState,
): Promise<void> {
  if (!isSupabaseConfigured) return;
  await supabase.from("decks").upsert({
    id: deck.id,
    user_id: userId,
    name: deck.name,
    is_public: Boolean(deck.isPublic),
    legend_slug: deck.legend?.slug ?? null,
    champion_slug: deck.chosenChampion?.slug ?? null,
    deck_data: deck,
    updated_at: new Date().toISOString(),
  });
}

export async function deleteCloudDeck(id: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  await supabase.from("decks").delete().eq("id", id);
}
