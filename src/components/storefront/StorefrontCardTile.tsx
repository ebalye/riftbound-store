import { Link } from "react-router-dom";
import { Cart } from "jiggicons-react";
import type { StoreListing } from "@/types/store";
import { formatPhp } from "@/lib/format";
import { addToCart } from "@/lib/cart/cart-store";
import { CardImage } from "@/components/ui/CardImage";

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
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#0A0A0B] text-white transition duration-200 hover:-translate-y-0.5 hover:border-zinc-500"
    >
      <Link
        to={`/cards/${listing.card_slug}`}
        className="relative aspect-[5/7] overflow-hidden bg-zinc-950"
      >
        <CardImage
          src={listing.image_url}
          alt={listing.card_name}
          variant="400w"
          srcSetVariants={["240w", "400w", "full"]}
          sizes="(min-width: 1024px) 220px, (min-width: 640px) 33vw, 50vw"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span
          className={`font-mono absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow ${
            soldOut ? "bg-zinc-900 text-zinc-400" : "bg-white text-black"
          }`}
        >
          {soldOut ? "Sold Out" : `${listing.stock_quantity} left`}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div>
          <Link
            to={`/cards/${listing.card_slug}`}
            className="line-clamp-1 text-sm font-semibold text-white hover:underline"
          >
            {listing.card_name}
          </Link>
          <p className="text-[11px] text-zinc-400">
            {listing.condition} · {listing.finish}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-zinc-800 pt-2.5">
          <span className="font-mono text-sm font-bold text-white">
            {formatPhp(Number(listing.price_php))}
          </span>
          <button
            type="button"
            disabled={soldOut}
            onClick={handleAdd}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
          >
            <Cart size={13} className="h-3.5 w-3.5" />
            {soldOut ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
