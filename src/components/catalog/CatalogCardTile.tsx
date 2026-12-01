import { Link } from "react-router-dom";
import { Sparkles, Swords } from "lucide-react";
import { Cart } from "jiggicons-react";
import type { CatalogCard } from "@/types/catalog";
import type { StoreListing } from "@/types/store";
import { RuneBadge } from "@/components/icons/RuneBadge";
import { formatPhp } from "@/lib/format";
import { addToCart } from "@/lib/cart/cart-store";
import { CardImage } from "@/components/ui/CardImage";

interface CatalogCardTileProps {
  card: CatalogCard;
  listing?: StoreListing;
  priority?: boolean;
}

export function CatalogCardTile({ card, listing, priority = false }: CatalogCardTileProps) {
  const inStock = listing && listing.stock_quantity > 0;

  return (
    <article
      data-gsap-card
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] transition hover:border-white/50"
    >
      <Link
        to={`/cards/${card.slug}`}
        className="relative aspect-[5/7] overflow-hidden bg-[#09090B]"
      >
        <CardImage
          src={card.imageUrl}
          alt={card.name}
          variant="400w"
          srcSetVariants={["240w", "400w", "full"]}
          sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
          priority={priority}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {inStock && (
          <span className="font-mono absolute top-2.5 left-2.5 rounded-md bg-white px-2.5 py-0.5 text-[11px] font-bold text-black shadow">
            Selling · {formatPhp(Number(listing.price_php))}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div>
          <Link
            to={`/cards/${card.slug}`}
            className="line-clamp-1 text-sm font-semibold text-white hover:text-amber-300"
          >
            {card.name}
          </Link>
          <p className="text-[11px] text-slate-400">
            {card.publicCode || card.setName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {card.domains.map((d) => (
            <RuneBadge key={d} domain={d} />
          ))}
          {card.energy !== null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-sky-300">
              <Sparkles className="h-3 w-3" />
              {card.energy}
            </span>
          )}
          {card.might !== null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-amber-300">
              <Swords className="h-3 w-3" />
              {card.might}
            </span>
          )}
        </div>

        {inStock && (
          <button
            type="button"
            onClick={() =>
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
              )
            }
            className="font-mono mt-auto inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-black transition hover:bg-zinc-200"
          >
            <Cart size={14} className="h-3.5 w-3.5" />
            Add to Cart
          </button>
        )}
      </div>
    </article>
  );
}
