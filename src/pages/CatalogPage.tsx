import { lazy, Suspense, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { CatalogGrid } from "@/components/catalog/CatalogGrid";
import { CatalogSearchControls } from "@/components/catalog/CatalogSearchControls";
import { useCatalog } from "@/hooks/useCatalog";
import { useStoreListings } from "@/hooks/useStoreListings";
import { filterAndSortCatalog } from "@/lib/catalog/filter-and-sort";
import type { CatalogSortField, RuneDomain, SortDirection } from "@/types/catalog";

const CardScannerModal = lazy(() =>
  import("@/components/scanner/CardScannerModal").then((m) => ({ default: m.CardScannerModal })),
);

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
                Personal Card Catalog
              </h1>
              <p className="text-xs text-zinc-400 sm:text-sm">
                Search by card name or rules text, filter by domain, and sort by Energy or Might.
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

        <CatalogGrid
          loading={loading}
          results={results}
          listingBySlug={listingBySlug}
          resetKey={`${search}|${runes.join(",")}|${sortBy}|${sortDir}|${onlyForSale}`}
        />
      </div>

      {scannerOpen && (
        <Suspense fallback={null}>
          <CardScannerModal
            open={scannerOpen}
            cards={cards}
            onClose={() => setScannerOpen(false)}
            onSelectCard={(card) => navigate(`/cards/${card.slug}`)}
          />
        </Suspense>
      )}
    </StoreLayout>
  );
}
