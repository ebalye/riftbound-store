import { useMemo, useRef } from "react";
import { Minus, Plus } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import type { DeckEntry } from "@/types/deck";
import { useCatalogRowScrollEffects } from "@/hooks/useGsapAnimations";
import { CardImage } from "@/components/ui/CardImage";

interface DeckSummaryCardGridProps {
  title: string;
  totalCount: number;
  targetCount?: number;
  entries: DeckEntry[];
  onAdd: (card: CatalogCard) => void;
  onRemove: (slug: string) => void;
}

export function DeckSummaryCardGrid({
  title,
  totalCount,
  targetCount,
  entries,
  onAdd,
  onRemove,
}: DeckSummaryCardGridProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const rows = useMemo(() => {
    const grouped: DeckEntry[][] = [];
    for (let i = 0; i < entries.length; i += 3) {
      grouped.push(entries.slice(i, i + 3));
    }
    return grouped;
  }, [entries]);

  useCatalogRowScrollEffects(scrollerRef, `summary-main-${rows.length}`);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between pb-1">
        <p className="font-mono text-[10px] font-semibold text-white uppercase">
          {title}
        </p>
        <span className="font-mono text-[10px] text-zinc-400">
          {totalCount}
          {targetCount ? `/${targetCount}` : ""}
        </span>
      </div>

      <div
        ref={scrollerRef}
        className="w-full min-h-[260px] flex-1 [container-type:size] snap-y snap-mandatory scroll-py-1 space-y-1 overflow-y-auto scroll-smooth px-0.5 py-1 pr-1"
      >
        {rows.length === 0 ? (
          <div className="flex h-full min-h-[120px] items-center justify-center rounded-lg border border-dashed border-[#262B40] bg-[#0B0D14]/40 p-4 text-center text-xs text-slate-500">
            Click cards from the picker to add them to {title}.
          </div>
        ) : (
          rows.map((row, rowIdx) => (
            <div
              key={rowIdx}
              data-gsap-row
              className="grid h-[calc(50cqh-2px)] min-h-[126px] origin-center snap-start grid-cols-3 gap-1"
            >
              {row.map((entry) => (
                <div
                  key={entry.card.slug}
                  className="flex h-full min-h-0 w-full items-center justify-center"
                >
                  <div className="group relative aspect-[5/7] w-[min(100%,calc(max(50cqh-2px,126px)*5/7))] overflow-hidden rounded-lg border border-[#262B40] bg-[#0B0D14]">
                    <button
                      type="button"
                      onClick={() => onRemove(entry.card.slug)}
                      title={`Click to remove 1x ${entry.card.name}`}
                      className="relative block h-full w-full cursor-pointer overflow-hidden bg-[#131624] transition group-hover:ring-1 group-hover:ring-rose-400/70"
                    >
                      <CardImage
                        src={entry.card.imageUrl}
                        alt={entry.card.name}
                        variant="240w"
                        srcSetVariants={["240w", "400w"]}
                        sizes="110px"
                        priority={rowIdx < 2}
                        className="h-full w-full object-cover transition group-hover:opacity-80"
                      />
                      <span className="font-mono absolute top-1 right-1 rounded bg-[#0B0D14]/90 px-1.5 py-0.5 text-[10px] font-bold text-[#F5B841] shadow">
                        ×{entry.quantity}
                      </span>
                      <span className="font-mono absolute bottom-6 left-1/2 -translate-x-1/2 rounded bg-rose-500/90 px-1.5 py-0.5 text-[9px] font-bold whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100">
                        −1
                      </span>
                    </button>
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 border-t border-[#1E2235]/80 bg-[#0B0D14]/90 px-1.5 py-0.5 backdrop-blur-xs">
                      <span className="truncate text-[10px] font-medium text-slate-200">
                        {entry.card.name}
                      </span>
                      <div className="inline-flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onRemove(entry.card.slug)}
                          className="rounded p-0.5 text-slate-400 hover:bg-[#1E2235] hover:text-white"
                        >
                          <Minus className="h-2.5 w-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onAdd(entry.card)}
                          className="rounded p-0.5 text-slate-400 hover:bg-[#1E2235] hover:text-white"
                        >
                          <Plus className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
