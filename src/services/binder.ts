import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import type { CatalogCard } from "@/types/catalog";
import type { StoreListing } from "@/types/store";

export interface CollectionItem {
  id: string;
  user_id: string;
  card_slug: string;
  card_name: string;
  public_code: string | null;
  image_url: string | null;
  condition: string;
  finish: string;
  quantity: number;
  estimated_price_php: number;
}

const RARITY_FALLBACK_PHP: Record<string, number> = {
  common: 25,
  uncommon: 60,
  rare: 150,
  epic: 380,
  legendary: 750,
};

export function estimateCardValuePhp(
  card: CatalogCard,
  listings: StoreListing[],
): number {
  const match = listings.find((l) => l.card_slug === card.slug);
  if (match) return Number(match.price_php);
  return RARITY_FALLBACK_PHP[card.rarity.toLowerCase()] ?? 50;
}

export async function fetchCollectionItems(
  userId: string,
): Promise<CollectionItem[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("collection_items")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  if (error) return [];
  return (data ?? []) as CollectionItem[];
}

export async function addCardToBinder(
  userId: string,
  card: CatalogCard,
  estimatedPhp: number,
): Promise<void> {
  const { data: existing } = await supabase
    .from("collection_items")
    .select("id, quantity")
    .eq("user_id", userId)
    .eq("card_slug", card.slug)
    .eq("condition", "Near Mint")
    .eq("finish", "Non-Foil")
    .maybeSingle();

  if (existing) {
    await supabase
      .from("collection_items")
      .update({
        quantity: existing.quantity + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
    return;
  }

  await supabase.from("collection_items").insert({
    user_id: userId,
    card_slug: card.slug,
    card_name: card.name,
    public_code: card.publicCode || null,
    image_url: card.imageUrl,
    condition: "Near Mint",
    finish: "Non-Foil",
    quantity: 1,
    estimated_price_php: estimatedPhp,
  });
}

export async function updateBinderItemQty(
  id: string,
  quantity: number,
): Promise<void> {
  if (quantity <= 0) {
    await supabase.from("collection_items").delete().eq("id", id);
    return;
  }
  await supabase
    .from("collection_items")
    .update({ quantity, updated_at: new Date().toISOString() })
    .eq("id", id);
}
