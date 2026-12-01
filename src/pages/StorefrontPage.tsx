import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { StorefrontHero } from "@/components/storefront/StorefrontHero";
import { WodayConnectorBand } from "@/components/storefront/WodayConnectorBand";
import { WodayShowcaseSection } from "@/components/storefront/WodayShowcaseSection";
import { WodayPillarsGrid } from "@/components/storefront/WodayPillarsGrid";
import { StorefrontFilters } from "@/components/storefront/StorefrontFilters";
import { StorefrontCardTile } from "@/components/storefront/StorefrontCardTile";
import { WodayFaqFooter } from "@/components/storefront/WodayFaqFooter";
import { LazyMount } from "@/components/ui/LazyMount";
import { StickyRoundedCard } from "@/components/ui/StickyRoundedCard";
import { useCatalog } from "@/hooks/useCatalog";
import { useStoreListings } from "@/hooks/useStoreListings";
import { useMixedTextScrollAnimations } from "@/hooks/useTextScrollAnimations";
import { sampleRandomCards } from "@/lib/catalog/sample-random-cards";
import type { RuneDomain } from "@/types/catalog";

export function StorefrontPage() {
  const { cards } = useCatalog();
  const { listings, loading, error } = useStoreListings();
  const [shuffleSeed, setShuffleSeed] = useState(() => Math.floor(Math.random() * 1_000_000));
  const [search, setSearch] = useState("");
  const [selectedRunes, setSelectedRunes] = useState<RuneDomain[]>([]);
  const [condition, setCondition] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showSoldOut, setShowSoldOut] = useState(false);
  const pageRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useMixedTextScrollAnimations(pageRef);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("snap-y", "snap-proximity", "scroll-pt-20");
    return () => html.classList.remove("snap-y", "snap-proximity", "scroll-pt-20");
  }, []);

  const toggleRune = (rune: RuneDomain) => {
    setSelectedRunes((prev) => (prev.includes(rune) ? prev.filter((r) => r !== rune) : [...prev, rune]));
  };

  const randomSample = useMemo(() => sampleRandomCards(cards, 11, shuffleSeed), [cards, shuffleSeed]);
  const showcaseCards = useMemo(() => randomSample.slice(0, 6), [randomSample]);
  const deckSpreadCards = useMemo(() => randomSample.slice(6, 11), [randomSample]);
  const listingBySlug = useMemo(() => new Map(listings.map((l) => [l.card_slug, l])), [listings]);
  const inStockListings = useMemo(() => listings.filter((l) => l.stock_quantity > 0), [listings]);
  const totalCopies = useMemo(() => inStockListings.reduce((sum, l) => sum + l.stock_quantity, 0), [inStockListings]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (!showSoldOut && item.stock_quantity <= 0) return false;
      if (condition !== "all" && item.condition !== condition) return false;
      if (selectedRunes.length > 0 && !selectedRunes.some((r) => item.domains.includes(r))) return false;
      if (term) {
        const matchName = item.card_name.toLowerCase().includes(term);
        const matchCode = (item.public_code ?? "").toLowerCase().includes(term);
        if (!matchName && !matchCode) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return Number(a.price_php) - Number(b.price_php);
      if (sortBy === "price_desc") return Number(b.price_php) - Number(a.price_php);
      if (sortBy === "energy") return (a.energy ?? 99) - (b.energy ?? 99);
      if (sortBy === "might") return (a.might ?? 99) - (b.might ?? 99);
      return b.created_at.localeCompare(a.created_at);
    });
  }, [listings, search, selectedRunes, condition, sortBy, showSoldOut]);

  return (
    <StoreLayout>
      <div ref={pageRef} className="bg-black text-white">
        <StorefrontHero
          inStockCount={inStockListings.length}
          totalCopies={totalCopies}
          showcaseCards={showcaseCards}
          listingBySlug={listingBySlug}
          onShuffle={() => setShuffleSeed((s) => s + 1)}
        />

        <WodayConnectorBand />
        <WodayShowcaseSection cards={deckSpreadCards} />
        <WodayPillarsGrid />

        <section id="singles-catalog" className="snap-start scroll-mt-20 px-4 py-8 sm:px-6">
          <StickyRoundedCard className="space-y-6 px-6 py-14 sm:px-12 sm:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-4">
              <div>
                <p data-text-anim="fade-up" className="text-xs font-medium text-zinc-500">In-Stock Singles</p>
                <h2 data-text-anim="clip-reveal" data-text-delay="0.06" className="font-display mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                  Available Storefront Listings
                </h2>
              </div>
              <Link
                to="/deckbuilder"
                className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-black transition hover:border-black"
              >
                Open Deckbuilder
              </Link>
            </div>

            <StorefrontFilters
              search={search} onSearchChange={setSearch}
              selectedRunes={selectedRunes} onToggleRune={toggleRune}
              condition={condition} onConditionChange={setCondition}
              sortBy={sortBy} onSortChange={setSortBy}
              showSoldOut={showSoldOut} onToggleSoldOut={() => setShowSoldOut((v) => !v)}
            />

            {error && (
              <div className="rounded-2xl border border-zinc-300 bg-zinc-100 p-4 text-sm text-zinc-800">{error}</div>
            )}

            <LazyMount rootMargin="180px" minHeight="320px">
              {loading ? (
                <div ref={gridRef} className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="aspect-[5/8] animate-pulse rounded-2xl bg-zinc-200" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-16 text-center">
                  <p className="text-base font-medium text-black">No cards currently match your filters.</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Add listings from the Seller Dashboard or browse all cards in the{" "}
                    <Link to="/catalog" className="text-black underline">Full Card Catalog</Link>.
                  </p>
                </div>
              ) : (
                <div ref={gridRef} className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {filtered.map((listing) => (
                    <StorefrontCardTile key={listing.id} listing={listing} />
                  ))}
                </div>
              )}
            </LazyMount>
          </StickyRoundedCard>
        </section>

        <WodayFaqFooter />
      </div>
    </StoreLayout>
  );
}
