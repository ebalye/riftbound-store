import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { useCatalog } from "@/hooks/useCatalog";
import { useDeckbuilder } from "@/hooks/useDeckbuilder";
import { useStoreListings } from "@/hooks/useStoreListings";
import { useTwoPhaseDeckScroll } from "@/hooks/useTwoPhaseDeckScroll";
import { computeMissingDeckPurchases } from "@/lib/deckbuilder/buy-missing";
import { addToCart } from "@/lib/cart/cart-store";
import { formatPhp } from "@/lib/format";
import { SavedDecksHome } from "@/components/deckbuilder/SavedDecksHome";
import { HandSimulatorModal } from "@/components/deckbuilder/HandSimulatorModal";
import { DeckEditorWorkspace } from "@/components/deckbuilder/DeckEditorWorkspace";
import { DeckOverlayModal, type DeckOverlayMode } from "@/components/deckbuilder/DeckOverlayModal";
import type { DeckBrowserTab } from "@/components/deckbuilder/DeckCardBrowser";

export function DeckbuilderPage() {
  const { cards, loading } = useCatalog();
  const { listings } = useStoreListings();
  const builder = useDeckbuilder(cards);
  const { compact, setCompact, scrollerRef, handleLeftWheel, handlePickerScroll } =
    useTwoPhaseDeckScroll();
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

  return (
    <StoreLayout>
      <div
        className={`mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 ${
          builder.deck ? "lg:h-[calc(100vh-4rem)] lg:overflow-hidden" : "py-8"
        }`}
      >
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Riftbound Deckbuilder
            </h1>
            {(!builder.deck || !compact) && (
              <p className="text-xs text-slate-400 sm:text-sm">
                Build legal 40-card Riftbound decks with matching Champion, 12 Runes, 3 Battlefields, and Sideboard.
              </p>
            )}
          </div>
          {builder.deck && (
            <button
              type="button"
              onClick={() => {
                setCompact(false);
                setOverlayMode(null);
                builder.closeEditor();
              }}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#131624] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#00E5FF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Decks
            </button>
          )}
        </div>

        {loading ? (
          <div className="h-64 animate-pulse rounded-xl bg-[#131624]" />
        ) : !builder.deck || !builder.validation ? (
          <SavedDecksHome
            decks={builder.savedDecks}
            onCreateNew={() => { builder.createNewDeck(); setCompact(false); setOverlayMode("legend"); }}
            onOpenDeck={(id) => { setCompact(false); builder.openDeck(id); }}
            onDeleteDeck={builder.deleteDeck}
          />
        ) : (
          <DeckEditorWorkspace
            allCards={cards}
            deck={builder.deck}
            validation={builder.validation}
            compact={compact}
            tab={tab}
            scrollerRef={scrollerRef}
            headerNotice={headerNotice}
            buyNotice={buyNotice}
            onLeftWheel={handleLeftWheel}
            onPickerScroll={handlePickerScroll}
            onToggleCompact={() => setCompact((v) => !v)}
            onExpand={() => setCompact(false)}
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

      {builder.deck && (
        <>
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
          <HandSimulatorModal open={handOpen} deck={builder.deck} onClose={() => setHandOpen(false)} />
        </>
      )}
    </StoreLayout>
  );
}
