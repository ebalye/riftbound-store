import { supabase } from "@/lib/supabase/client";
import type { CatalogCard } from "@/types/catalog";
import type { StoreListing } from "@/types/store";
import { estimateCardValuePhp } from "@/services/binder";

export interface BuylistItem {
  cardSlug: string;
  cardName: string;
  imageUrl: string | null;
  quantity: number;
  unitQuotePhp: number;
}

export function computeBuylistQuotePhp(
  card: CatalogCard,
  listings: StoreListing[],
  payoutMethod: "store_credit" | "gcash",
): number {
  const market = estimateCardValuePhp(card, listings);
  const rate = payoutMethod === "store_credit" ? 0.65 : 0.55;
  return Math.max(10, Math.round(market * rate));
}

export async function submitBuylist(params: {
  userId?: string;
  customerEmail: string;
  payoutMethod: "store_credit" | "gcash";
  items: BuylistItem[];
}): Promise<void> {
  const totalQuotePhp = params.items.reduce(
    (s, i) => s + i.unitQuotePhp * i.quantity,
    0,
  );
  const { error } = await supabase.from("buylist_submissions").insert({
    user_id: params.userId ?? null,
    customer_email: params.customerEmail,
    payout_method: params.payoutMethod,
    items: params.items,
    total_quote_php: totalQuotePhp,
  });
  if (error) throw new Error(error.message);
}
