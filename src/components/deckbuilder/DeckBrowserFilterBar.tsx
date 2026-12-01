import { Search } from "lucide-react";
import type { DeckBrowserTab } from "@/components/deckbuilder/DeckCardBrowser";

interface DeckBrowserFilterBarProps {
  tab: DeckBrowserTab;
  onTabChange: (tab: DeckBrowserTab) => void;
  search: string;
  onSearchChange: (q: string) => void;
  typeFilter: string;
  onTypeFilterChange: (t: string) => void;
}

export function DeckBrowserFilterBar({
  tab,
  onTabChange,
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
}: DeckBrowserFilterBarProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 pb-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#09090B] p-0.5">
          <span className="font-mono hidden px-1.5 text-[10px] text-zinc-500 uppercase sm:inline">
            Add to
          </span>
          <button
            type="button"
            onClick={() => onTabChange("mainboard")}
            className={`font-mono rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              tab === "mainboard"
                ? "bg-white text-black"
                : "text-zinc-300 hover:bg-zinc-900"
            }`}
          >
            Mainboard
          </button>
          <button
            type="button"
            onClick={() => onTabChange("sideboard")}
            className={`font-mono rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              tab === "sideboard"
                ? "bg-zinc-200 text-black"
                : "text-zinc-300 hover:bg-zinc-900"
            }`}
          >
            Sideboard
          </button>
        </div>

        <button
          type="button"
          onClick={() => onTabChange("battlefields")}
          className={`font-mono rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            tab === "battlefields"
              ? "bg-white text-black"
              : "border border-zinc-800 bg-[#09090B] text-zinc-300 hover:bg-zinc-900"
          }`}
        >
          Battlefields
        </button>
      </div>

      <div className="flex flex-1 gap-2 sm:max-w-md">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search legal cards..."
            className="w-full rounded-lg border border-zinc-800 bg-[#09090B] py-1.5 pr-3 pl-9 text-xs text-white focus:border-white focus:outline-none"
          />
        </div>
        {tab !== "battlefields" && (
          <select
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="all">All Types</option>
            <option value="unit">Units</option>
            <option value="spell">Spells</option>
            <option value="gear">Gear</option>
          </select>
        )}
      </div>
    </div>
  );
}
