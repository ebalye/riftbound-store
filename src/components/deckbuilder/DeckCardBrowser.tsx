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
  MAX_SIDEBOARD_SIZE,
} from "@/lib/deckbuilder/rules";

export type DeckBrowserTab = "mainboard" | "sideboard" | "battlefields";
const BATCH_SIZE = 20;

function getPickerCols(): number {
  if (typeof window === "undefined") return 5;
  if (window.innerWidth >= 1024) return 5;
  if (window.innerWidth >= 768) return 4;
  if (window.innerWidth >= 640) return 3;
  return 2;
}

interface DeckCardBrowserProps {
  allCards: CatalogCard[];
  deck: DeckState;
  tab: DeckBrowserTab;
  scrollerRef: RefObject<HTMLDivElement | null>;
  onTabChange: (tab: DeckBrowserTab) => void;
  onAddToZone: (zone: "mainboard" | "sideboard", card: CatalogCard) => void;
  onToggleBattlefield: (card: CatalogCard) => void;
}

export function DeckCardBrowser({
  allCards, deck, tab, scrollerRef,
  onTabChange, onAddToZone, onToggleBattlefield,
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

  const isBf = tab === "battlefields";
  const pool = isBf ? "battlefields" : "cards";
  const targetZone = tab === "sideboard" ? "sideboard" : "mainboard";
  const sideboardFull =
    deck.sideboard.reduce((sum, e) => sum + e.quantity, 0) >= MAX_SIDEBOARD_SIZE;

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCards.filter((card) => {
      if (pool === "battlefields") {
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
  }, [allCards, deck.legend, pool, typeFilter, search]);

  const rows = useMemo(() => {
    const slice = filteredCards.slice(0, visibleCount);
    const grouped: CatalogCard[][] = [];
    for (let i = 0; i < slice.length; i += cols) grouped.push(slice.slice(i, i + cols));
    return grouped;
  }, [filteredCards, visibleCount, cols]);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
  }, [pool, typeFilter, search, deck.legend?.slug, scrollerRef]);

  useEffect(() => {
    const lookahead = filteredCards.slice(visibleCount, visibleCount + 10).map((c) => c.imageUrl);
    preloadCardImages(lookahead, 10, "240w");
  }, [filteredCards, visibleCount]);

  useCatalogRowScrollEffects(scrollerRef, `${pool}-${rows.length}-${cols}`);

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
    <div className="flex min-h-0 flex-col rounded-xl border border-zinc-800 bg-[#111113] p-3 sm:p-4 [@media(min-width:1024px)_and_(min-height:740px)]:flex-1">
      <DeckBrowserFilterBar
        tab={tab} onTabChange={onTabChange} search={search}
        onSearchChange={setSearch} typeFilter={typeFilter} onTypeFilterChange={setTypeFilter}
      />

      {!deck.legend && !isBf ? (
        <p className="py-12 text-center text-sm text-slate-400">
          Select a Legend above to browse cards matching its domains.
        </p>
      ) : (
        <div ref={scrollerRef} className="h-[500px] w-full shrink-0 [container-type:size] snap-y snap-mandatory scroll-py-1 space-y-1 overflow-y-auto scroll-smooth py-1 pr-1 [@media(min-width:1024px)_and_(min-height:740px)]:h-auto [@media(min-width:1024px)_and_(min-height:740px)]:min-h-0 [@media(min-width:1024px)_and_(min-height:740px)]:flex-1">
          {rows.map((row, idx) => (
            <div
              key={idx}
              data-gsap-row
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              className="grid h-[calc(50cqh-2px)] min-h-[150px] origin-center snap-start gap-1"
            >
              {row.map((card) => (
                <DeckCardBrowserTile
                  key={card.id} card={card} isBattlefield={isBf}
                  bfSelected={deck.battlefields.some((b) => b.slug === card.slug)}
                  targetZone={targetZone} sideboardFull={sideboardFull}
                  copies={getCombinedCardCount(deck, card.slug)} maxCopies={getMaxCopies(card)}
                  priority={idx < 2}
                  onAction={() => (isBf ? onToggleBattlefield(card) : onAddToZone(targetZone, card))}
                />
              ))}
            </div>
          ))}
          <div ref={sentinelRef} className="!mt-0 h-px" />
        </div>
      )}
    </div>
  );
}
