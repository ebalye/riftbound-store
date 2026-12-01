import { Minus, Plus } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import type { DeckEntry } from "@/types/deck";

interface DeckSummaryCardGridProps {
  title: string;
  entries: DeckEntry[];
  onAdd: (card: CatalogCard) => void;
  onRemove: (slug: string) => void;
}

export function DeckSummaryCardGrid({
  title,
  entries,
  onAdd,
  onRemove,
}: DeckSummaryCardGridProps) {
  return (
    <div className="space-y-2">
      <p className="font-mono text-[11px] text-slate-400 uppercase">{title}</p>
      {entries.length === 0 ? (
        <p className="text-xs text-slate-500">No cards added.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 pr-1">
          {entries.map((entry) => (
            <div
              key={entry.card.slug}
              className="group relative overflow-hidden rounded-lg border border-[#262B40] bg-[#0B0D14]"
            >
              <button
                type="button"
                onClick={() => onRemove(entry.card.slug)}
                title={`Click to remove 1x ${entry.card.name}`}
                className="relative block aspect-[5/7] w-full cursor-pointer bg-[#131624] transition group-hover:ring-1 group-hover:ring-rose-400/70"
              >
                {entry.card.imageUrl && (
                  <img
                    src={entry.card.imageUrl}
                    alt={entry.card.name}
                    decoding="async"
                    className="h-full w-full object-cover transition group-hover:opacity-80"
                  />
                )}
                <span className="font-mono absolute top-1.5 right-1.5 rounded-md bg-[#0B0D14]/90 px-2 py-0.5 text-xs font-bold text-[#F5B841] shadow">
                  ×{entry.quantity}
                </span>
                <span className="font-mono absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-rose-500/90 px-2 py-0.5 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100">
                  −1 Remove
                </span>
              </button>
              <div className="flex items-center justify-between gap-1 px-2 py-1">
                <span className="truncate text-[11px] font-medium text-slate-200">
                  {entry.card.name}
                </span>
                <div className="inline-flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onRemove(entry.card.slug)}
                    className="rounded p-0.5 text-slate-400 hover:bg-[#1E2235] hover:text-white"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdd(entry.card)}
                    className="rounded p-0.5 text-slate-400 hover:bg-[#1E2235] hover:text-white"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
