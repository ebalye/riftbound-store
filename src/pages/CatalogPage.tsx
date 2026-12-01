import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { CatalogCardTile } from "@/components/catalog/CatalogCardTile";
import { CatalogSearchControls } from "@/components/catalog/CatalogSearchControls";
import { CardScannerModal } from "@/components/scanner/CardScannerModal";
import { useCatalog } from "@/hooks/useCatalog";
import { useStoreListings } from "@/hooks/useStoreListings";
import { useCatalogRowScrollEffects } from "@/hooks/useGsapAnimations";
import { filterAndSortCatalog } from "@/lib/catalog/filter-and-sort";
import { preloadCardImages } from "@/services/image-preloader";
import type { CatalogCard, CatalogSortField, RuneDomain, SortDirection } from "@/types/catalog";

const BATCH_SIZE = 25;

function getColumnsCount(): number {
  if (typeof window === "undefined") return 5;
  if (window.innerWidth >= 1024) return 5;
  if (window.innerWidth >= 768) return 4;
  if (window.innerWidth >= 640) return 3;
  return 2;
}

export function CatalogPage() {
  const navigate = useNavigate();
  const { cards, loading, error } = useCatalog();
  const { listings } = useStoreListings();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [runes, setRunes] = useState<RuneDomain[]>([]);
  const [sortBy, setSortBy] = useState<CatalogSortField>("name");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [onlyForSale, setOnlyForSale] = useState(false);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [cols, setCols] = useState(getColumnsCount);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onResize = () => setCols(getColumnsCount());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const listingBySlug = useMemo(() => {
    const map = new Map<string, (typeof listings)[number]>();
    for (const l of listings) {
      if (l.stock_quantity > 0 && !map.has(l.card_slug)) {
        map.set(l.card_slug, l);
      }
    }
    return map;
  }, [listings]);

  const sellingSlugs = useMemo(() => new Set(listingBySlug.keys()), [listingBySlug]);

  const results = useMemo(
    () =>
      filterAndSortCatalog(
        cards,
        { search, runes, sortBy, sortDir, onlyForSale },
        sellingSlugs,
      ),
    [cards, search, runes, sortBy, sortDir, onlyForSale, sellingSlugs],
  );

  const rows = useMemo(() => {
    const slice = results.slice(0, visibleCount);
    const grouped: CatalogCard[][] = [];
    for (let i = 0; i < slice.length; i += cols) {
      grouped.push(slice.slice(i, i + cols));
    }
    return grouped;
  }, [results, visibleCount, cols]);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
  }, [search, runes, sortBy, sortDir, onlyForSale]);

  useEffect(() => {
    preloadCardImages(
      results.slice(visibleCount, visibleCount + BATCH_SIZE).map((c) => c.imageUrl),
      BATCH_SIZE,
    );
  }, [results, visibleCount]);

  useCatalogRowScrollEffects(scrollerRef, `${loading}-${rows.length}-${cols}`);

  useEffect(() => {
    const el = sentinelRef.current;
    const root = scrollerRef.current;
    if (!el || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(results.length, c + BATCH_SIZE));
        }
      },
      { root },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [results.length]);

  const handleSortChange = (value: string) => {
    const [field, dir] = value.split(":") as [CatalogSortField, SortDirection];
    setSortBy(field);
    setSortDir(dir);
  };

  return (
    <StoreLayout>
      <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
        <div className="shrink-0 space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Riftbound Card Catalog
              </h1>
              <p className="text-xs text-slate-400 sm:text-sm">
                Search by card name or rules text, filter by Rune, and sort by Energy or Might.
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-slate-400">
              {results.length.toLocaleString()} cards matching
            </span>
          </div>

          <CatalogSearchControls
            search={search}
            onSearchChange={setSearch}
            runes={runes}
            onToggleRune={(r) =>
              setRunes((prev) =>
                prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r],
              )
            }
            sortBy={sortBy}
            sortDir={sortDir}
            onSortChange={handleSortChange}
            onlyForSale={onlyForSale}
            onOnlyForSaleChange={setOnlyForSale}
            onOpenScanner={() => setScannerOpen(true)}
          />

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
              {error}
            </div>
          )}
        </div>

        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 snap-y snap-mandatory space-y-4 overflow-y-auto scroll-smooth py-2 pr-1"
        >
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i} className="aspect-[5/8] animate-pulse rounded-xl bg-[#131624]" />
              ))}
            </div>
          ) : (
            <>
              {rows.map((row, idx) => (
                <div
                  key={idx}
                  data-gsap-row
                  className="grid origin-center snap-start grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
                >
                  {row.map((card) => (
                    <CatalogCardTile
                      key={card.id}
                      card={card}
                      listing={listingBySlug.get(card.slug)}
                    />
                  ))}
                </div>
              ))}
              <div ref={sentinelRef} className="h-8" />
            </>
          )}
        </div>
      </div>

      <CardScannerModal
        open={scannerOpen}
        cards={cards}
        onClose={() => setScannerOpen(false)}
        onSelectCard={(card) => navigate(`/cards/${card.slug}`)}
      />
    </StoreLayout>
  );
}
