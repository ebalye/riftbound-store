import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import type { CardCondition, CardFinish, StoreListing } from "@/types/store";
import type { CatalogCard } from "@/types/catalog";

export async function fetchActiveListings(): Promise<StoreListing[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("store_listings")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as StoreListing[];
}

export async function fetchAllListingsAdmin(): Promise<StoreListing[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("store_listings")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as StoreListing[];
}

export interface CreateListingInput {
  card: CatalogCard;
  condition: CardCondition;
  finish: CardFinish;
  pricePhp: number;
  stockQuantity: number;
  notes?: string;
}

function toListingRow(input: CreateListingInput) {
  return {
    card_id: input.card.id,
    card_slug: input.card.slug,
    card_name: input.card.name,
    public_code: input.card.publicCode || null,
    set_id: input.card.setId || null,
    domains: input.card.domains,
    energy: input.card.energy,
    might: input.card.might,
    rarity: input.card.rarity || null,
    image_url: input.card.imageUrl,
    condition: input.condition,
    finish: input.finish,
    price_php: input.pricePhp,
    stock_quantity: input.stockQuantity,
    is_active: true,
    notes: input.notes ?? null,
    updated_at: new Date().toISOString(),
  };
}

export async function upsertListing(
  input: CreateListingInput,
): Promise<StoreListing> {
  const { data, error } = await supabase
    .from("store_listings")
    .upsert(toListingRow(input), { onConflict: "card_slug,condition,finish" })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as StoreListing;
}

export async function upsertListingsBatch(
  inputs: CreateListingInput[],
): Promise<StoreListing[]> {
  if (inputs.length === 0) return [];
  const { data, error } = await supabase
    .from("store_listings")
    .upsert(inputs.map(toListingRow), { onConflict: "card_slug,condition,finish" })
    .select("*");
  if (error) throw new Error(error.message);
  return (data ?? []) as StoreListing[];
}

export async function updateListingFields(
  id: string,
  fields: Partial<
    Pick<StoreListing, "price_php" | "stock_quantity" | "is_active" | "notes">
  >,
): Promise<void> {
  const { error } = await supabase
    .from("store_listings")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteListing(id: string): Promise<void> {
  const { error } = await supabase.from("store_listings").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
