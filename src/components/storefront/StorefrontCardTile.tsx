import { Link } from "react-router-dom";
import { ShoppingBag, Sparkles, Swords } from "lucide-react";
import type { StoreListing } from "@/types/store";
import { formatPhp } from "@/lib/format";
import { RuneBadge } from "@/components/icons/RuneBadge";
import { addToCart } from "@/lib/cart/cart-store";

interface StorefrontCardTileProps {
  listing: StoreListing;
}

export function StorefrontCardTile({ listing }: StorefrontCardTileProps) {
  const soldOut = listing.stock_quantity <= 0;

  const handleAdd = () => {
    if (soldOut) return;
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
      1,
    );
  };

  return (
    <article
      data-gsap-card
      className="group flex flex-col overflow-hidden rounded-xl border border-[#1E2235] bg-[#131624] transition hover:border-[#00E5FF]/50"
    >
      <Link
        to={`/cards/${listing.card_slug}`}
        className="relative aspect-[5/7] overflow-hidden bg-[#0B0D14]"
      >
        {listing.image_url ? (
          <img
            src={listing.image_url}
            alt={listing.card_name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-500">
            No Art
          </div>
        )}
        <span
          className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow ${
            soldOut
              ? "bg-slate-950/90 text-rose-400"
              : "bg-slate-950/85 text-emerald-300"
          }`}
        >
          {soldOut ? "Sold Out" : `${listing.stock_quantity} left`}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div>
          <Link
            to={`/cards/${listing.card_slug}`}
            className="line-clamp-1 text-sm font-semibold text-white hover:text-amber-300"
          >
            {listing.card_name}
          </Link>
          <p className="text-xs text-slate-400">
            {listing.condition} · {listing.finish}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {listing.domains.map((d) => (
            <RuneBadge key={d} domain={d} />
          ))}
          {listing.energy !== null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-sky-300">
              <Sparkles className="h-3 w-3" />
              {listing.energy}
            </span>
          )}
          {listing.might !== null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-amber-300">
              <Swords className="h-3 w-3" />
              {listing.might}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-mono text-base font-bold text-[#F5B841]">
            {formatPhp(Number(listing.price_php))}
          </span>
          <button
            type="button"
            disabled={soldOut}
            onClick={handleAdd}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-[#00E5FF] px-3 py-1.5 text-xs font-bold text-[#0B0D14] transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-[#1E2235] disabled:text-slate-500"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {soldOut ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
