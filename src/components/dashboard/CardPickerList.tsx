import { Search } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";

interface CardPickerListProps {
  query: string;
  onQueryChange: (q: string) => void;
  matches: CatalogCard[];
  selectedId?: string;
  onSelect: (card: CatalogCard) => void;
}

export function CardPickerList({
  query,
  onQueryChange,
  matches,
  selectedId,
  onSelect,
}: CardPickerListProps) {
  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search OpenRift card name or code..."
          className="w-full rounded-lg border border-[#262B40] bg-[#0B0D14] py-2 pr-3 pl-9 text-sm text-white placeholder-slate-500 focus:border-[#00E5FF] focus:outline-none"
        />
      </div>

      <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-lg border border-[#1E2235] bg-[#0B0D14] p-2">
        {matches.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelect(card)}
            className={`flex w-full items-center justify-between gap-3 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
              selectedId === card.id
                ? "border-[#00E5FF]/50 bg-[#00E5FF]/15 text-[#00E5FF]"
                : "border-transparent text-slate-300 hover:bg-[#131624]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {card.imageUrl ? (
                <img
                  src={card.imageUrl}
                  alt={card.name}
                  loading="lazy"
                  className="h-10 w-7 shrink-0 rounded object-cover bg-[#131624]"
                />
              ) : (
                <div className="flex h-10 w-7 shrink-0 items-center justify-center rounded bg-[#131624] text-[9px] text-slate-500">
                  N/A
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-medium">{card.name}</p>
                <p className="truncate text-[10px] text-slate-400">
                  {card.setName}
                </p>
              </div>
            </div>
            <span className="font-mono shrink-0 text-[11px] text-slate-400">
              {card.publicCode}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
