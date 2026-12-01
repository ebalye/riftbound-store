import { Check, Plus } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import { DeckCardHoverOverlay } from "@/components/deckbuilder/DeckCardHoverOverlay";

interface DeckCardBrowserTileProps {
  card: CatalogCard;
  isBattlefield: boolean;
  bfSelected: boolean;
  copies: number;
  maxCopies: number;
  onAction: () => void;
}

export function DeckCardBrowserTile({
  card,
  isBattlefield,
  bfSelected,
  copies,
  maxCopies,
  onAction,
}: DeckCardBrowserTileProps) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-[#262B40] bg-[#0B0D14]">
      <div className="group relative aspect-[5/7] bg-[#131624]">
        {card.imageUrl && (
          <img
            src={card.imageUrl}
            alt={card.name}
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
        <DeckCardHoverOverlay card={card} />
        {!isBattlefield && copies > 0 && (
          <span className="font-mono absolute top-1.5 right-1.5 rounded bg-[#0B0D14]/90 px-1.5 py-0.5 text-[10px] font-bold text-[#F5B841]">
            {copies}/{maxCopies}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2">
        <p className="line-clamp-1 text-xs font-semibold text-white">
          {card.name}
        </p>
        <button
          type="button"
          disabled={!isBattlefield && copies >= maxCopies}
          onClick={onAction}
          className={`font-mono mt-auto inline-flex w-full items-center justify-center gap-1 rounded py-1 text-[11px] font-bold transition ${
            isBattlefield && bfSelected
              ? "bg-emerald-500 text-slate-950"
              : "bg-[#00E5FF] text-[#0B0D14] hover:brightness-110 disabled:bg-[#1E2235] disabled:text-slate-500"
          }`}
        >
          {isBattlefield && bfSelected ? (
            <>
              <Check className="h-3 w-3" /> Selected
            </>
          ) : (
            <>
              <Plus className="h-3 w-3" /> Add
            </>
          )}
        </button>
      </div>
    </div>
  );
}
