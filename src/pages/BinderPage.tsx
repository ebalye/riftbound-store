import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, Plus, Search } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { useAuthUser } from "@/hooks/useAuthUser";
import { useCatalog } from "@/hooks/useCatalog";
import { useStoreListings } from "@/hooks/useStoreListings";
import {
  addCardToBinder,
  estimateCardValuePhp,
  fetchCollectionItems,
  updateBinderItemQty,
  type CollectionItem,
} from "@/services/binder";
import { BinderCardTile } from "@/components/binder/BinderCardTile";
import { CardScannerModal } from "@/components/scanner/CardScannerModal";
import { formatPhp } from "@/lib/format";
import type { CatalogCard } from "@/types/catalog";

export function BinderPage() {
  const { user } = useAuthUser();
  const { cards } = useCatalog();
  const { listings } = useStoreListings();
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [search, setSearch] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);

  const loadBinder = useCallback(() => {
    if (!user) return;
    void fetchCollectionItems(user.id).then(setItems);
  }, [user]);

  useEffect(() => {
    loadBinder();
  }, [loadBinder]);

  const handleAdd = async (card: CatalogCard) => {
    if (!user) return;
    await addCardToBinder(user.id, card, estimateCardValuePhp(card, listings));
    setSearch("");
    loadBinder();
  };

  const quickMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return cards
      .filter((c) => c.name.toLowerCase().includes(q) || c.publicCode.toLowerCase().includes(q))
      .slice(0, 6);
  }, [cards, search]);

  const totalValue = useMemo(
    () => items.reduce((s, i) => s + Number(i.estimated_price_php) * i.quantity, 0),
    [items],
  );
  const totalCopies = useMemo(
    () => items.reduce((s, i) => s + i.quantity, 0),
    [items],
  );

  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              My Collection Binder
            </h1>
            <p className="font-mono text-xs text-slate-400">
              {totalCopies} cards · Est. Portfolio Value:{" "}
              <span className="text-[#F5B841]">{formatPhp(totalValue)}</span>
            </p>
          </div>
          {user && (
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="font-mono inline-flex items-center gap-2 rounded-lg bg-[#00E5FF] px-4 py-2 text-xs font-bold text-[#0B0D14] hover:brightness-110"
            >
              <Camera className="h-4 w-4" />
              Scan Card to Binder
            </button>
          )}
        </div>

        {!user ? (
          <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-10 text-center space-y-3">
            <p className="text-sm text-slate-300">
              Sign in to sync your personal Riftbound binder across devices.
            </p>
            <Link to="/dashboard/login" className="font-mono inline-block rounded-lg bg-[#00E5FF] px-4 py-2 text-xs font-bold text-[#0B0D14]">
              Sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search card name or code to add to binder..."
                className="w-full rounded-lg border border-[#262B40] bg-[#131624] py-2 pr-3 pl-9 text-sm text-white focus:border-[#00E5FF] focus:outline-none"
              />
              {quickMatches.length > 0 && (
                <div className="absolute z-20 mt-1 w-full space-y-1 rounded-lg border border-[#262B40] bg-[#131624] p-2 shadow-xl">
                  {quickMatches.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => void handleAdd(c)}
                      className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs text-slate-200 hover:bg-[#1E2235]"
                    >
                      <span>{c.name}</span>
                      <Plus className="h-3.5 w-3.5 text-[#00E5FF]" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {items.map((item) => (
                <BinderCardTile
                  key={item.id}
                  item={item}
                  onUpdateQty={(id, qty) =>
                    void updateBinderItemQty(id, qty).then(loadBinder)
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>

      <CardScannerModal
        open={scannerOpen}
        cards={cards}
        onClose={() => setScannerOpen(false)}
        onSelectCard={(c) => void handleAdd(c)}
      />
    </StoreLayout>
  );
}
