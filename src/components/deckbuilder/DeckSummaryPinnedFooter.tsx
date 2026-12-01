import { Minus, Plus, X } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import type { DeckEntry } from "@/types/deck";
import { BATTLEFIELD_COUNT, MAX_SIDEBOARD_SIZE } from "@/lib/deckbuilder/rules";
import type { DeckBrowserTab } from "@/components/deckbuilder/DeckCardBrowser";
import { CardImage } from "@/components/ui/CardImage";

interface DeckSummaryPinnedFooterProps {
  sideboard: DeckEntry[];
  battlefields: CatalogCard[];
  onAddSideboard: (card: CatalogCard) => void;
  onRemoveSideboard: (slug: string) => void;
  onToggleBattlefield: (card: CatalogCard) => void;
  onSelectTab?: (tab: DeckBrowserTab) => void;
}

export function DeckSummaryPinnedFooter({
  sideboard, battlefields, onAddSideboard, onRemoveSideboard, onToggleBattlefield, onSelectTab,
}: DeckSummaryPinnedFooterProps) {
  const sideboardCount = sideboard.reduce((s, e) => s + e.quantity, 0);

  return (
    <div className="shrink-0 space-y-2 border-t border-zinc-800 pt-2.5">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold text-white uppercase">Sideboard</span>
          <span className="font-mono text-[10px] text-zinc-400">{sideboardCount}/{MAX_SIDEBOARD_SIZE}</span>
        </div>

        {sideboard.length === 0 ? (
          <button
            type="button"
            onClick={() => onSelectTab?.("sideboard")}
            className="w-full rounded-md border border-dashed border-zinc-800 bg-[#09090B]/60 px-2.5 py-2 text-left text-[11px] text-zinc-500 transition hover:border-white/60 hover:text-zinc-300"
          >
            No sideboard cards — click to add to Sideboard
          </button>
        ) : (
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {sideboard.map((entry) => (
              <div key={entry.card.slug} className="w-12 shrink-0 overflow-hidden rounded-md border border-zinc-800 bg-[#09090B]">
                <button
                  type="button"
                  onClick={() => onRemoveSideboard(entry.card.slug)}
                  title={`Remove 1x ${entry.card.name}`}
                  className="group relative block aspect-[5/7] w-full bg-[#111113]"
                >
                  <CardImage
                    src={entry.card.imageUrl}
                    alt={entry.card.name}
                    variant="120w"
                    className="h-full w-full object-cover transition group-hover:opacity-75"
                  />
                  <span className="font-mono absolute top-0.5 right-0.5 rounded bg-white px-1 text-[9px] font-bold text-black">
                    ×{entry.quantity}
                  </span>
                </button>
                <div className="flex items-center justify-between border-t border-zinc-800 px-1 py-0.5">
                  <button
                    type="button"
                    onClick={() => onRemoveSideboard(entry.card.slug)}
                    aria-label={`Remove 1 ${entry.card.name}`}
                    className="rounded p-0.5 text-zinc-400 hover:bg-zinc-900 hover:text-white"
                  >
                    <Minus className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    disabled={sideboardCount >= MAX_SIDEBOARD_SIZE}
                    onClick={() => onAddSideboard(entry.card)}
                    aria-label={`Add 1 ${entry.card.name}`}
                    className="rounded p-0.5 text-zinc-400 hover:bg-zinc-900 hover:text-white disabled:opacity-35"
                  >
                    <Plus className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold text-white uppercase">Battlefields</span>
          <span className={`font-mono text-[10px] ${battlefields.length === BATTLEFIELD_COUNT ? "text-white" : "text-zinc-400"}`}>
            {battlefields.length}/{BATTLEFIELD_COUNT}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((idx) => {
            const bf = battlefields[idx];
            if (!bf) {
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectTab?.("battlefields")}
                  className="font-mono flex h-12 items-center justify-center rounded-md border border-dashed border-zinc-800 bg-[#09090B]/60 text-[10px] text-zinc-500 transition hover:border-white/60 hover:text-zinc-300"
                >
                  Slot {idx + 1}
                </button>
              );
            }
            return (
              <button
                key={bf.slug}
                type="button"
                onClick={() => onToggleBattlefield(bf)}
                title={`Remove ${bf.name}`}
                className="group relative h-12 overflow-hidden rounded-md border border-zinc-800 bg-[#09090B] text-left hover:border-white"
              >
                <CardImage
                  src={bf.imageUrl}
                  alt={bf.name}
                  variant="120w"
                  className="h-full w-full object-cover transition group-hover:opacity-75"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/75 to-transparent px-1 pt-2 pb-0.5 text-[9px] font-medium text-white">
                  <span className="block truncate">{bf.name}</span>
                </span>
                <span className="absolute top-0.5 right-0.5 rounded bg-white p-0.5 text-black opacity-0 transition group-hover:opacity-100">
                  <X className="h-2.5 w-2.5" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
