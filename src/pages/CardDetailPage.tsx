import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Sparkles, Swords } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { RuneBadge } from "@/components/icons/RuneBadge";
import { CardRulesText } from "@/components/cards/CardRulesText";
import { CardImage } from "@/components/ui/CardImage";
import { useCatalog } from "@/hooks/useCatalog";
import { useStoreListings } from "@/hooks/useStoreListings";
import { formatPhp } from "@/lib/format";
import { addToCart } from "@/lib/cart/cart-store";

export function CardDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { cards, loading } = useCatalog();
  const { listings } = useStoreListings();

  const card = cards.find((c) => c.slug === slug);
  const matchingListings = listings.filter((l) => l.card_slug === slug);

  return (
    <StoreLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link
          to="/catalog"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>

        {loading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-slate-900" />
        ) : !card ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center text-slate-300">
            Card not found.
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-[320px_1fr]">
            <div className="aspect-[5/7] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
              <CardImage
                src={card.imageUrl}
                alt={card.name}
                variant="full"
                srcSetVariants={["400w", "full"]}
                sizes="(min-width: 768px) 320px, 100vw"
                priority
              />
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
                  {card.setName} · {card.publicCode} · {card.rarity}
                </p>
                <h1 className="mt-1 text-3xl font-bold text-white">
                  {card.name}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {card.domains.map((d) => (
                  <RuneBadge key={d} domain={d} />
                ))}
                {card.energy !== null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1 text-xs text-sky-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Energy {card.energy}
                  </span>
                )}
                {card.might !== null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1 text-xs text-amber-300">
                    <Swords className="h-3.5 w-3.5" />
                    Might {card.might}
                  </span>
                )}
              </div>

              <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <CardRulesText text={card.description || card.effectText} />
                {card.flavorText && (
                  <p className="border-t border-slate-800 pt-2 text-xs text-slate-400 italic">
                    {card.flavorText}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
                  Available in Store
                </h2>
                {matchingListings.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    Currently not listed for sale.
                  </p>
                ) : (
                  matchingListings.map((listing) => (
                    <div
                      key={listing.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {listing.condition} · {listing.finish}
                        </p>
                        <p className="text-xs text-slate-400">
                          {listing.stock_quantity > 0
                            ? `${listing.stock_quantity} copies in stock`
                            : "Sold out"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-amber-300">
                          {formatPhp(Number(listing.price_php))}
                        </span>
                        <button
                          type="button"
                          disabled={listing.stock_quantity <= 0}
                          onClick={() =>
                            addToCart({
                              listingId: listing.id,
                              cardSlug: listing.card_slug,
                              cardName: listing.card_name,
                              publicCode: listing.public_code,
                              imageUrl: listing.image_url,
                              condition: listing.condition,
                              finish: listing.finish,
                              unitPricePhp: Number(listing.price_php),
                              stockQuantity: listing.stock_quantity,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
