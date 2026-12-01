import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { fetchPublicDeckById } from "@/services/cloud-decks";
import { upsertSavedDeck } from "@/services/decks";
import { useStoreListings } from "@/hooks/useStoreListings";
import { computeMissingDeckPurchases } from "@/lib/deckbuilder/buy-missing";
import { validateDeck } from "@/lib/deckbuilder/rules";
import { addToCart } from "@/lib/cart/cart-store";
import { formatPhp } from "@/lib/format";
import { DeckDetailView } from "@/components/deckbuilder/DeckDetailView";
import type { DeckState } from "@/types/deck";

const HandSimulatorModal = lazy(() =>
  import("@/components/deckbuilder/HandSimulatorModal").then((m) => ({
    default: m.HandSimulatorModal,
  })),
);

export function PublicDeckPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { listings } = useStoreListings();
  const [deck, setDeck] = useState<DeckState | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [handOpen, setHandOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchPublicDeckById(id)
      .then((d) => {
        setDeck(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const validation = useMemo(() => (deck ? validateDeck(deck) : null), [deck]);

  const handleBuyMissing = () => {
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
      visibility: "private",
    });
    navigate("/deckbuilder");
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    void navigator.clipboard.writeText(shareUrl);
    setNotice(`Share link copied: ${shareUrl}`);
  };

  return (
    <StoreLayout>
      <div className="mx-auto max-w-[1220px] space-y-4 px-4 py-6 sm:px-6 sm:py-8">
        <Link
          to="/deckbuilder"
          className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Deckbuilder
        </Link>

        {loading ? (
          <div className="h-64 animate-pulse rounded-xl bg-[#111113]" />
        ) : !deck || !validation ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#111113] p-10 text-center text-zinc-300">
            Deck not found or private.
          </div>
        ) : (
          <DeckDetailView
            deck={deck}
            validation={validation}
            listings={listings}
            isOwner={false}
            authorLabel="Community"
            notice={notice}
            onClone={handleClone}
            onPlayHands={() => setHandOpen(true)}
            onShare={handleShare}
            onBuyMissing={handleBuyMissing}
          />
        )}
      </div>

      {deck && handOpen && (
        <Suspense fallback={null}>
          <HandSimulatorModal
            open={handOpen}
            deck={deck}
            onClose={() => setHandOpen(false)}
          />
        </Suspense>
      )}
    </StoreLayout>
  );
}
