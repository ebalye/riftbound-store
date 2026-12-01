import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Cart } from "jiggicons-react";
import type { StoreListing } from "@/types/store";
import { useCart } from "@/hooks/useCart";

interface AddToCartControlProps {
  listing: StoreListing;
  label?: string;
  fullWidth?: boolean;
}

export function AddToCartControl({
  listing,
  label = "Add",
  fullWidth = false,
}: AddToCartControlProps) {
  const { items, addToCart } = useCart();
  const [qty, setQty] = useState(1);

  const inCartQty =
    items.find((i) => i.listingId === listing.id)?.quantity ?? 0;
  const remaining = Math.max(0, listing.stock_quantity - inCartQty);
  const soldOut = listing.stock_quantity <= 0;
  const maxedOut = !soldOut && remaining <= 0;
  const clampedQty = remaining > 0 ? Math.min(Math.max(1, qty), remaining) : 1;

  const handleAdd = () => {
    if (soldOut || maxedOut) return;
    addToCart(
      {
        listingId: listing.id,
        cardSlug: listing.card_slug,
        cardName: listing.card_name,
        publicCode: listing.public_code,
        imageUrl: listing.image_url,
        condition: listing.condition,
        finish: listing.finish,
        unitPricePhp: Number(listing.price_php),
        stockQuantity: listing.stock_quantity,
      },
      clampedQty,
    );
    setQty(1);
  };

  if (soldOut || maxedOut) {
    return (
      <button
        type="button"
        disabled
        className={`inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1.5 text-[11px] font-semibold text-zinc-400 ${
          fullWidth ? "w-full" : ""
        }`}
      >
        {soldOut ? "Sold Out" : `Max in Cart (${inCartQty}/${listing.stock_quantity})`}
      </button>
    );
  }

  return (
    <div
      className={`flex items-center gap-1.5 ${
        fullWidth ? "w-full justify-between" : ""
      }`}
    >
      <div className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-950 text-white">
        <button
          type="button"
          aria-label="Decrease copies"
          disabled={clampedQty <= 1}
          onClick={() => setQty((q) => Math.max(1, Math.min(q, remaining) - 1))}
          className="cursor-pointer rounded-l-full px-2 py-1.5 text-zinc-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span
          aria-label="Copies to add"
          className="font-mono min-w-5 text-center text-[11px] font-semibold text-white"
        >
          {clampedQty}
        </span>
        <button
          type="button"
          aria-label="Increase copies"
          disabled={clampedQty >= remaining}
          onClick={() => setQty((q) => Math.min(remaining, q + 1))}
          className="cursor-pointer rounded-r-full px-2 py-1.5 text-zinc-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.97] ${
          fullWidth ? "flex-1" : ""
        }`}
      >
        <Cart size={13} className="h-3.5 w-3.5" />
        {label}
      </button>
    </div>
  );
}
