import { lazy, Suspense, useMemo, useRef, useState, type FormEvent } from "react";
import { Camera, X } from "lucide-react";
import { useCatalog } from "@/hooks/useCatalog";
import { useModalTransition } from "@/hooks/useGsapAnimations";
import { upsertListingsBatch } from "@/services/listings";
import { CardPickerList } from "@/components/dashboard/CardPickerList";
import { SelectedCardsTray } from "@/components/dashboard/SelectedCardsTray";
import type { CatalogCard } from "@/types/catalog";
import type { CardCondition, CardFinish } from "@/types/store";

const CardScannerModal = lazy(() =>
  import("@/components/scanner/CardScannerModal").then((m) => ({ default: m.CardScannerModal })),
);

interface AddCardModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function AddCardModal({ open, onClose, onSaved }: AddCardModalProps) {
  const { cards } = useCatalog();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CatalogCard[]>([]);
  const [condition, setCondition] = useState<CardCondition>("Near Mint");
  const [finish, setFinish] = useState<CardFinish>("Non-Foil");
  const [pricePhp, setPricePhp] = useState("150");
  const [stockQuantity, setStockQuantity] = useState("1");
  const [saving, setSaving] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useModalTransition(panelRef, backdropRef, open);

  const selectedIds = useMemo(() => new Set(selected.map((c) => c.id)), [selected]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cards.slice(0, 20);
    return cards
      .filter((c) => c.name.toLowerCase().includes(q) || c.publicCode.toLowerCase().includes(q))
      .slice(0, 20);
  }, [cards, query]);

  if (!open) return null;

  const toggleCard = (card: CatalogCard) => {
    setSelected((prev) =>
      prev.some((c) => c.id === card.id) ? prev.filter((c) => c.id !== card.id) : [...prev, card],
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selected.length === 0 || saving) return;
    setSaving(true);
    setError(null);
    try {
      await upsertListingsBatch(
        selected.map((card) => ({ card, condition, finish, pricePhp: Number(pricePhp), stockQuantity: Number(stockQuantity) })),
      );
      setSelected([]);
      setQuery("");
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save listings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={backdropRef} className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div ref={panelRef} className="w-full max-w-lg rounded-xl border border-[#1E2235] bg-[#131624] p-6 text-slate-100 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Add Cards to Store</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-2.5 py-1 text-xs font-semibold text-[#00E5FF] hover:bg-[#00E5FF]/20"
            >
              <Camera className="h-3.5 w-3.5" /> Scan
            </button>
            <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <CardPickerList query={query} onQueryChange={setQuery} matches={matches} selectedIds={selectedIds} onToggle={toggleCard} />
          <SelectedCardsTray cards={selected} onRemove={(id) => setSelected((prev) => prev.filter((c) => c.id !== id))} onClear={() => setSelected([])} />

          <div className="grid grid-cols-2 gap-3">
            <select value={condition} onChange={(e) => setCondition(e.target.value as CardCondition)} className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm">
              <option value="Near Mint">Near Mint</option>
              <option value="Lightly Played">Lightly Played</option>
              <option value="Moderately Played">Moderately Played</option>
              <option value="Heavily Played">Heavily Played</option>
            </select>
            <select value={finish} onChange={(e) => setFinish(e.target.value as CardFinish)} className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm">
              <option value="Non-Foil">Non-Foil</option>
              <option value="Foil">Foil</option>
              <option value="Overnumbered">Overnumbered</option>
              <option value="Signed">Signed</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input type="number" min="0" step="0.01" required value={pricePhp} onChange={(e) => setPricePhp(e.target.value)} placeholder="Price (PHP)" className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
            <input type="number" min="0" required value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} placeholder="Stock Qty" className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            disabled={selected.length === 0 || saving}
            className="font-mono w-full rounded-lg bg-[#00E5FF] py-2.5 text-sm font-bold text-[#0B0D14] hover:brightness-110 disabled:opacity-50"
          >
            {saving
              ? `Publishing ${selected.length}...`
              : selected.length > 1
                ? `Publish ${selected.length} Cards to Storefront`
                : "Publish to Storefront"}
          </button>
        </form>
      </div>

      {scannerOpen && (
        <Suspense fallback={null}>
          <CardScannerModal
            open={scannerOpen}
            cards={cards}
            onClose={() => setScannerOpen(false)}
            onSelectCard={(card) => {
              setSelected((prev) => (prev.some((c) => c.id === card.id) ? prev : [...prev, card]));
              setQuery(card.name);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
