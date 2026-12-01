import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { StorefrontHero } from "@/components/storefront/StorefrontHero";
import { StorefrontFilters } from "@/components/storefront/StorefrontFilters";
import { StorefrontCardTile } from "@/components/storefront/StorefrontCardTile";
import { useStoreListings } from "@/hooks/useStoreListings";
import { useStaggerGrid } from "@/hooks/useGsapAnimations";
import type { RuneDomain } from "@/types/catalog";

export function StorefrontPage() {
  const { listings, loading, error } = useStoreListings();
  const [search, setSearch] = useState("");
  const [selectedRunes, setSelectedRunes] = useState<RuneDomain[]>([]);
  const [condition, setCondition] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showSoldOut, setShowSoldOut] = useState(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const toggleRune = (rune: RuneDomain) => {
    setSelectedRunes((prev) =>
      prev.includes(rune) ? prev.filter((r) => r !== rune) : [...prev, rune],
    );
  };

  const inStockListings = useMemo(
    () => listings.filter((l) => l.stock_quantity > 0),
    [listings],
  );

  const totalCopies = useMemo(
    () => inStockListings.reduce((sum, l) => sum + l.stock_quantity, 0),
    [inStockListings],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (!showSoldOut && item.stock_quantity <= 0) return false;
      if (condition !== "all" && item.condition !== condition) return false;
      if (
        selectedRunes.length > 0 &&
        !selectedRunes.some((r) => item.domains.includes(r))
      ) {
        return false;
      }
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

  useStaggerGrid(gridRef, "[data-gsap-card]", `${loading}-${filtered.length}`);

  return (
    <StoreLayout>
      <StorefrontHero
        inStockCount={inStockListings.length}
        totalCopies={totalCopies}
      />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <StorefrontFilters
          search={search}
          onSearchChange={setSearch}
          selectedRunes={selectedRunes}
          onToggleRune={toggleRune}
          condition={condition}
          onConditionChange={setCondition}
          sortBy={sortBy}
          onSortChange={setSortBy}
          showSoldOut={showSoldOut}
          onToggleSoldOut={() => setShowSoldOut((v) => !v)}
        />

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <div
            ref={gridRef}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[5/8] animate-pulse rounded-2xl bg-slate-900"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
            <p className="text-base font-medium text-slate-200">
              No cards currently match your filters.
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Add cards from the Seller Dashboard or explore all 1,100+ cards in
              the{" "}
              <Link to="/catalog" className="text-amber-300 underline">
                Full Card Catalog
              </Link>
              .
            </p>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            {filtered.map((listing) => (
              <StorefrontCardTile key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
