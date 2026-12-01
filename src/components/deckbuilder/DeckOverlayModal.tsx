import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import { getMatchingChampionsForLegend } from "@/lib/deckbuilder/rules";
import { preloadCardImages } from "@/services/image-preloader";
import { useModalTransition } from "@/hooks/useGsapAnimations";
import { DeckCardHoverOverlay } from "@/components/deckbuilder/DeckCardHoverOverlay";
import { DeckImportBox } from "@/components/deckbuilder/DeckImportBox";

export type DeckOverlayMode = "legend" | "champion" | "import" | null;

interface DeckOverlayModalProps {
  mode: DeckOverlayMode;
  allCards: CatalogCard[];
  legend: CatalogCard | null;
  onClose: () => void;
  onSelectLegend: (card: CatalogCard) => void;
  onSelectChampion: (card: CatalogCard) => void;
  onImportText: (text: string) => void;
}

export function DeckOverlayModal({
  mode,
  allCards,
  legend,
  onClose,
  onSelectLegend,
  onSelectChampion,
  onImportText,
}: DeckOverlayModalProps) {
  const [search, setSearch] = useState("");
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useModalTransition(panelRef, backdropRef, mode !== null);

  const legends = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCards.filter(
      (c) =>
        c.types.includes("legend") &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          (c.tags ?? []).some((t) => t.toLowerCase().includes(q))),
    );
  }, [allCards, search]);

  const champions = useMemo(
    () => getMatchingChampionsForLegend(allCards, legend),
    [allCards, legend],
  );

  useEffect(() => {
    if (mode === "legend") preloadCardImages(legends.map((l) => l.imageUrl), 60);
    if (mode === "champion") {
      preloadCardImages(champions.map((c) => c.imageUrl), 20);
    }
  }, [mode, legends, champions]);

  if (!mode) return null;

  const title =
    mode === "legend"
      ? "Select a Legend"
      : mode === "champion"
        ? `Select Champion for ${legend?.name ?? "Legend"}`
        : "Import Deck List";

  return (
    <div
      ref={backdropRef}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl space-y-4 rounded-xl border border-[#1E2235] bg-[#131624] p-5 text-slate-100 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-[#1E2235] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === "import" && (
          <DeckImportBox onImport={onImportText} onClose={onClose} />
        )}

        {mode === "legend" && (
          <div className="space-y-3">
            <div className="relative max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Legends..."
                className="w-full rounded-lg border border-[#262B40] bg-[#0B0D14] py-1.5 pr-3 pl-8 text-xs text-white focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
            <div className="grid max-h-[60vh] grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-5">
              {legends.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onSelectLegend(l)}
                  className="group relative aspect-[5/7] overflow-hidden rounded-lg border border-[#262B40] bg-[#0B0D14] hover:border-[#00E5FF]"
                >
                  {l.imageUrl && (
                    <img src={l.imageUrl} alt={l.name} decoding="async" className="h-full w-full object-cover" />
                  )}
                  <DeckCardHoverOverlay card={l} />
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === "champion" && legend && (
          <div className="grid max-h-[60vh] grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-5">
            {champions.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectChampion(c)}
                className="group relative aspect-[5/7] overflow-hidden rounded-lg border border-[#262B40] bg-[#0B0D14] hover:border-[#F5B841]"
              >
                {c.imageUrl && (
                  <img src={c.imageUrl} alt={c.name} decoding="async" className="h-full w-full object-cover" />
                )}
                <DeckCardHoverOverlay card={c} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
