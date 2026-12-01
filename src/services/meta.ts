import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import type { DeckState } from "@/types/deck";

export interface TournamentDeck {
  id: string;
  event_name: string;
  placement: string;
  legend_slug: string;
  legend_name: string;
  champion_slug: string | null;
  deck_data: DeckState;
  created_at: string;
}

export async function fetchTournamentDecks(): Promise<TournamentDeck[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("tournament_decks")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return [];
  return (data ?? []) as TournamentDeck[];
}

export async function submitTournamentDeck(params: {
  userId: string;
  eventName: string;
  placement: string;
  deck: DeckState;
}): Promise<void> {
  if (!params.deck.legend) throw new Error("Deck must have a Legend");
  const { error } = await supabase.from("tournament_decks").insert({
    user_id: params.userId,
    event_name: params.eventName,
    placement: params.placement,
    legend_slug: params.deck.legend.slug,
    legend_name: params.deck.legend.name,
    champion_slug: params.deck.chosenChampion?.slug ?? null,
    deck_data: params.deck,
  });
  if (error) throw new Error(error.message);
}
