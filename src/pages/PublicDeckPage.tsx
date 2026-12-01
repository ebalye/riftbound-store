import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Copy, ShoppingBag } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { fetchPublicDeckById } from "@/services/cloud-decks";
import { upsertSavedDeck } from "@/services/decks";
import { useStoreListings } from "@/hooks/useStoreListings";
import { computeMissingDeckPurchases } from "@/lib/deckbuilder/buy-missing";
import { addToCart } from "@/lib/cart/cart-store";
import { formatPhp } from "@/lib/format";
import type { DeckState } from "@/types/deck";

export function PublicDeckPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { listings } = useStoreListings();
  const [deck, setDeck] = useState<DeckState | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchPublicDeckById(id)
      .then((d) => {
        setDeck(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const handleBuyDeck = () => {
    if (!deck) return;
    const res = computeMissingDeckPurchases(deck, listings);
    for (const item of res.itemsToAdd) {
      addToCart(item, item.quantity);
    }
    setNotice(
      res.totalCardsAdded > 0
        ? `Added ${res.totalCardsAdded} cards (${formatPhp(res.totalPhp)}) to cart.`
        : "None of these cards are currently in stock.",
    );
  };

  const handleClone = () => {
    if (!deck) return;
    upsertSavedDeck({
      ...deck,
      id: crypto.randomUUID(),
      name: `${deck.name} (Copy)`,
      isPublic: false,
    });
    navigate("/deckbuilder");
  };

  return (
    <StoreLayout>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          to="/deckbuilder"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-[#00E5FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Deckbuilder
        </Link>

        {loading ? (
          <div className="h-64 animate-pulse rounded-xl bg-[#131624]" />
        ) : !deck ? (
          <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-10 text-center text-slate-300">
            Deck not found or private.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E2235] bg-[#131624] p-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-white">
                  {deck.name}
                </h1>
                <p className="text-xs text-slate-400">
                  {deck.legend?.name} · {deck.chosenChampion?.name}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleBuyDeck}
                  className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-[#F5B841] px-4 py-2 text-xs font-bold text-[#0B0D14] hover:brightness-110"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Buy Available Cards
                </button>
                <button
                  type="button"
                  onClick={handleClone}
                  className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-[#00E5FF] px-4 py-2 text-xs font-bold text-[#0B0D14] hover:brightness-110"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Clone to My Decks
                </button>
              </div>
            </div>

            {notice && <p className="font-mono text-xs text-[#00E5FF]">{notice}</p>}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {deck.mainboard.map((entry) => (
                <div
                  key={entry.card.slug}
                  className="relative overflow-hidden rounded-lg border border-[#262B40] bg-[#131624]"
                >
                  <div className="aspect-[5/7]">
                    {entry.card.imageUrl && (
                      <img
                        src={entry.card.imageUrl}
                        alt={entry.card.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <span className="font-mono absolute top-1.5 right-1.5 rounded bg-[#0B0D14]/90 px-2 py-0.5 text-xs font-bold text-[#F5B841]">
                    ×{entry.quantity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
