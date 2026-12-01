import { lazy, Suspense, useRef, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { useCatalog } from "@/hooks/useCatalog";
import { useDeckbuilder } from "@/hooks/useDeckbuilder";
import { useStoreListings } from "@/hooks/useStoreListings";
import { useAuthUser } from "@/hooks/useAuthUser";
import { computeMissingDeckPurchases } from "@/lib/deckbuilder/buy-missing";
import { addToCart } from "@/lib/cart/cart-store";
import { formatPhp } from "@/lib/format";
import { SavedDecksHome } from "@/components/deckbuilder/SavedDecksHome";
import { DeckDetailView } from "@/components/deckbuilder/DeckDetailView";
import { DeckEditorWorkspace } from "@/components/deckbuilder/DeckEditorWorkspace";
import type { DeckOverlayMode } from "@/components/deckbuilder/DeckOverlayModal";
import type { DeckBrowserTab } from "@/components/deckbuilder/DeckCardBrowser";

const DeckOverlayModal = lazy(() =>
  import("@/components/deckbuilder/DeckOverlayModal").then((m) => ({ default: m.DeckOverlayModal })),
);
const HandSimulatorModal = lazy(() =>
  import("@/components/deckbuilder/HandSimulatorModal").then((m) => ({ default: m.HandSimulatorModal })),
);

export function DeckbuilderPage() {
  const { cards, loading } = useCatalog();
  const { listings } = useStoreListings();
  const { user } = useAuthUser();
  const builder = useDeckbuilder(cards);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [tab, setTab] = useState<DeckBrowserTab>("mainboard");
  const [overlayMode, setOverlayMode] = useState<DeckOverlayMode>(null);
  const [handOpen, setHandOpen] = useState(false);
  const [buyNotice, setBuyNotice] = useState<string | null>(null);
  const [headerNotice, setHeaderNotice] = useState<string | null>(null);

  const handleBuyMissing = () => {
    if (!builder.deck) return;
    const res = computeMissingDeckPurchases(builder.deck, listings);
    for (const item of res.itemsToAdd) addToCart(item, item.quantity);
    setBuyNotice(
      res.totalCardsAdded > 0
        ? `Added ${res.totalCardsAdded} cards (${formatPhp(res.totalPhp)}) to cart.${res.outOfStockNames.length > 0 ? ` Out of stock: ${res.outOfStockNames.slice(0, 3).join(", ")}` : ""}`
        : "No missing cards from this deck are currently in stock.",
    );
  };

  const handleShare = () => {
    if (!builder.deck) return;
    if (!builder.deck.isPublic) builder.togglePublic();
    const shareUrl = `${window.location.origin}/decks/${builder.deck.id}`;
    void navigator.clipboard.writeText(shareUrl);
    setBuyNotice(`Share link copied: ${shareUrl}`);
  };

  const isEditMode = Boolean(builder.deck && mode === "edit");

  return (
    <StoreLayout>
      <div
        className={`mx-auto flex max-w-[1220px] flex-col gap-4 px-4 sm:px-6 ${
          isEditMode
            ? "py-4 [@media(min-width:1024px)_and_(min-height:740px)]:h-[calc(100vh-5rem)] [@media(min-width:1024px)_and_(min-height:740px)]:overflow-hidden"
            : "py-6 sm:py-8"
        }`}
      >
        {/* Top Breadcrumb / Action Bar */}
        {!builder.deck ? (
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                Personal Deckbuilder
              </h1>
              <p className="text-xs text-zinc-400 sm:text-sm">
                Build 40-card decks with matching Champion, 12 Runes, 3 Battlefields, and Sideboard.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setOverlayMode(null);
                if (isEditMode) builder.commitVersion();
                setMode("view");
                builder.closeEditor();
                setBuyNotice(null);
                setHeaderNotice(null);
              }}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Decks
            </button>

            {isEditMode && (
              <button
                type="button"
                onClick={() => {
                  setOverlayMode(null);
                  builder.commitVersion();
                  setMode("view");
                }}
                className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-black transition hover:bg-zinc-200"
              >
                <Check className="h-3.5 w-3.5" />
                Done Editing
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="h-64 animate-pulse rounded-xl bg-[#111113]" />
        ) : !builder.deck || !builder.validation ? (
          <SavedDecksHome
            decks={builder.savedDecks}
            onCreateNew={() => {
              builder.createNewDeck();
              setMode("edit");
              setOverlayMode("legend");
            }}
            onOpenDeck={(id) => {
              builder.openDeck(id);
              setMode("view");
              setBuyNotice(null);
              setHeaderNotice(null);
            }}
            onDeleteDeck={builder.deleteDeck}
          />
        ) : mode === "view" ? (
          <DeckDetailView
            deck={builder.deck}
            validation={builder.validation}
            listings={listings}
            isOwner
            authorLabel={user?.email?.split("@")[0] ?? "You"}
            notice={buyNotice}
            onEdit={() => setMode("edit")}
            onPlayHands={() => setHandOpen(true)}
            onShare={handleShare}
            onBuyMissing={handleBuyMissing}
            onCycleVisibility={builder.cycleVisibility}
            onSaveGuide={builder.saveGuide}
            onUpdateMatchups={builder.updateMatchups}
            onUpdateMatches={builder.updateMatches}
          />
        ) : (
          <DeckEditorWorkspace
            allCards={cards}
            deck={builder.deck}
            validation={builder.validation}
            tab={tab}
            scrollerRef={scrollerRef}
            headerNotice={headerNotice}
            buyNotice={buyNotice}
            onTabChange={setTab}
            onNameChange={builder.setDeckName}
            onOpenOverlay={setOverlayMode}
            onTogglePublic={builder.togglePublic}
            onClear={builder.clearDeck}
            onAdjustRune={builder.adjustRune}
            onNotice={setHeaderNotice}
            onTestHand={() => setHandOpen(true)}
            onBuyMissing={handleBuyMissing}
            onAddToZone={builder.addToZone}
            onRemoveFromZone={builder.removeFromZone}
            onToggleBattlefield={builder.toggleBattlefield}
          />
        )}
      </div>

      {builder.deck && (overlayMode !== null || handOpen) && (
        <Suspense fallback={null}>
          {overlayMode !== null && (
            <DeckOverlayModal
              mode={overlayMode}
              allCards={cards}
              legend={builder.deck.legend}
              onClose={() => setOverlayMode(null)}
              onSelectLegend={(l) => {
                builder.selectLegend(l);
                setOverlayMode("champion");
              }}
              onSelectChampion={(c) => {
                builder.selectChampion(c);
                setOverlayMode(null);
              }}
              onImportText={(txt) => {
                const unmatched = builder.importDeckText(txt);
                setOverlayMode(null);
                setHeaderNotice(
                  unmatched.length > 0
                    ? `Imported with unmatched cards: ${unmatched.join(", ")}`
                    : "Deck imported successfully!",
                );
              }}
            />
          )}
          {handOpen && (
            <HandSimulatorModal open={handOpen} deck={builder.deck} onClose={() => setHandOpen(false)} />
          )}
        </Suspense>
      )}
    </StoreLayout>
  );
}
