import { X } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import { CardImage } from "@/components/ui/CardImage";

interface SelectedCardsTrayProps {
  cards: CatalogCard[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function SelectedCardsTray({
  cards,
  onRemove,
  onClear,
}: SelectedCardsTrayProps) {
  if (cards.length === 0) return null;

  return (
    <div className="space-y-1.5 rounded-lg border border-[#1E2235] bg-[#0B0D14] p-2.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-mono font-semibold text-[#00E5FF]">
          {cards.length} card{cards.length === 1 ? "" : "s"} selected
        </span>
        <button
          type="button"
          onClick={onClear}
          className="font-mono text-slate-400 hover:text-rose-400"
        >
          Clear all
        </button>
      </div>
      <div className="flex max-h-20 flex-wrap gap-1.5 overflow-y-auto">
        {cards.map((card) => (
          <span
            key={card.id}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#262B40] bg-[#131624] py-0.5 pr-1.5 pl-1 text-[11px] text-slate-200"
          >
            {card.imageUrl && (
              <div className="h-5 w-3.5 shrink-0 overflow-hidden rounded-xs">
                <CardImage src={card.imageUrl} alt={card.name} variant="120w" priority />
              </div>
            )}
            <span className="max-w-32 truncate">{card.name}</span>
            <button
              type="button"
              onClick={() => onRemove(card.id)}
              aria-label={`Remove ${card.name}`}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
