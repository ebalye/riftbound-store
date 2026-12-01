import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";
import { preloadCardImages } from "@/services/image-preloader";
import { useCatalogRowScrollEffects } from "@/hooks/useGsapAnimations";
import { DeckBrowserFilterBar } from "@/components/deckbuilder/DeckBrowserFilterBar";
import { DeckCardBrowserTile } from "@/components/deckbuilder/DeckCardBrowserTile";
import {
  getCombinedCardCount,
  getMaxCopies,
  isCardLegalForMainOrSide,
} from "@/lib/deckbuilder/rules";

export type DeckBrowserTab = "mainboard" | "sideboard" | "battlefields";
const BATCH_SIZE = 24;

function getPickerCols(): number {
  if (typeof window === "undefined") return 4;
  if (window.innerWidth >= 768) return 4;
  if (window.innerWidth >= 640) return 3;
  return 2;
}

interface DeckCardBrowserProps {
  allCards: CatalogCard[];
  deck: DeckState;
  tab: DeckBrowserTab;
  compact: boolean;
  scrollerRef: RefObject<HTMLDivElement | null>;
  onScrollerScroll: () => void;
  onTabChange: (tab: DeckBrowserTab) => void;
  onAddToZone: (zone: "mainboard" | "sideboard", card: CatalogCard) => void;
  onToggleBattlefield: (card: CatalogCard) => void;
}

export function DeckCardBrowser({
  allCards, deck, tab, compact, scrollerRef,
  onScrollerScroll, onTabChange, onAddToZone, onToggleBattlefield,
}: DeckCardBrowserProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [cols, setCols] = useState(getPickerCols);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onResize = () => setCols(getPickerCols());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCards.filter((card) => {
      if (tab === "battlefields") {
        if (!card.types.includes("battlefield")) return false;
      } else {
        if (!isCardLegalForMainOrSide(card, deck.legend)) return false;
        if (typeFilter !== "all" && !card.types.includes(typeFilter)) return false;
      }
      if (!q) return true;
      return (
        card.name.toLowerCase().includes(q) ||
        card.description.toLowerCase().includes(q) ||
        card.publicCode.toLowerCase().includes(q)
      );
    });
  }, [allCards, deck.legend, tab, typeFilter, search]);

  const rows = useMemo(() => {
    const slice = filteredCards.slice(0, visibleCount);
    const grouped: CatalogCard[][] = [];
    for (let i = 0; i < slice.length; i += cols) grouped.push(slice.slice(i, i + cols));
    return grouped;
  }, [filteredCards, visibleCount, cols]);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
  }, [tab, typeFilter, search, deck.legend?.slug, scrollerRef]);

  useEffect(() => {
    const lookahead = filteredCards.slice(visibleCount, visibleCount + BATCH_SIZE).map((c) => c.imageUrl);
    preloadCardImages(lookahead, BATCH_SIZE);
  }, [filteredCards, visibleCount]);

  useCatalogRowScrollEffects(scrollerRef, `${tab}-${rows.length}-${cols}-${compact}`);

  useEffect(() => {
    const el = sentinelRef.current;
    const root = scrollerRef.current;
    if (!el || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(filteredCards.length, c + BATCH_SIZE));
        }
      },
      { root },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [filteredCards.length, scrollerRef]);

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-[#1E2235] bg-[#131624] p-3 sm:p-4">
      <DeckBrowserFilterBar
        tab={tab} onTabChange={onTabChange} search={search}
        onSearchChange={setSearch} typeFilter={typeFilter} onTypeFilterChange={setTypeFilter}
      />

      {!deck.legend && tab !== "battlefields" ? (
        <p className="py-12 text-center text-sm text-slate-400">
          Select a Legend above to browse cards matching its domains.
        </p>
      ) : (
        <div
          ref={scrollerRef}
          onScroll={onScrollerScroll}
          className="min-h-0 flex-1 snap-y snap-mandatory space-y-3 overflow-y-auto scroll-smooth py-2 pr-1"
        >
          {rows.map((row, idx) => (
            <div key={idx} data-gsap-row className="grid origin-center snap-start grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {row.map((card) => {
                const isBf = tab === "battlefields";
                return (
                  <DeckCardBrowserTile
                    key={card.id}
                    card={card}
                    isBattlefield={isBf}
                    bfSelected={deck.battlefields.some((b) => b.slug === card.slug)}
                    copies={getCombinedCardCount(deck, card.slug)}
                    maxCopies={getMaxCopies(card)}
                    onAction={() => (isBf ? onToggleBattlefield(card) : onAddToZone(tab, card))}
                  />
                );
              })}
            </div>
          ))}
          <div ref={sentinelRef} className="h-6" />
        </div>
      )}
    </div>
  );
}
