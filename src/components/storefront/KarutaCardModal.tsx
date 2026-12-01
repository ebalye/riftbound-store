import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ShoppingBag, X } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import type { StoreListing } from "@/types/store";
import { formatPhp } from "@/lib/format";
import { addToCart } from "@/lib/cart/cart-store";
import { CardRulesText } from "@/components/cards/CardRulesText";
import { CardImage } from "@/components/ui/CardImage";
import { useModalTransition } from "@/hooks/useGsapAnimations";

interface KarutaCardModalProps {
  card: CatalogCard | null;
  listing?: StoreListing;
  onClose: () => void;
}

export function KarutaCardModal({ card, listing, onClose }: KarutaCardModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  useModalTransition(panelRef, backdropRef, Boolean(card));

  useEffect(() => {
    if (!card) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, onClose]);

  if (!card) return null;

  const inStock = Boolean(listing && listing.stock_quantity > 0);
  const handleAdd = () => {
    if (!listing || !inStock) return;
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
    <div
      ref={backdropRef}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="relative grid w-full max-w-2xl gap-6 rounded-2xl border border-zinc-800 bg-[#09090B] p-6 shadow-2xl sm:grid-cols-[220px_1fr]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close card preview"
          className="absolute top-4 right-4 rounded-full border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-400 transition hover:border-white hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto aspect-[5/7] w-48 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 sm:w-full">
          <CardImage
            src={card.imageUrl}
            alt={card.name}
            variant="400w"
            srcSetVariants={["240w", "400w", "full"]}
            sizes="220px"
            priority
          />
        </div>

        <div className="flex flex-col justify-between gap-4 pr-6">
          <div className="space-y-3">
            <div className="font-mono flex flex-wrap items-center gap-2 text-[11px] text-zinc-400 uppercase">
              <span>{card.publicCode || card.setName || "Riftbound"}</span>
              <span>·</span>
              <span>{card.rarity}</span>
            </div>
            <h3 className="font-display text-2xl font-bold tracking-tight text-white">
              {card.name}
            </h3>
            {(card.energy !== null || card.might !== null) && (
              <p className="font-mono text-xs text-zinc-300">
                {card.energy !== null ? `Energy ${card.energy}` : ""}
                {card.energy !== null && card.might !== null ? " · " : ""}
                {card.might !== null ? `Might ${card.might}` : ""}
              </p>
            )}
            <CardRulesText
              text={card.description || card.effectText}
              className="text-xs leading-relaxed text-zinc-300"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-zinc-800 pt-4">
            {inStock && listing && (
              <button
                type="button"
                onClick={handleAdd}
                className="font-mono inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-zinc-200 active:scale-[0.98]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Add {formatPhp(Number(listing.price_php))}
              </button>
            )}
            <Link
              to={`/cards/${card.slug}`}
              className="font-mono inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:border-white"
            >
              View Card Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
