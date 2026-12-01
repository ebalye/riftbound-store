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
      <div className="flex gap-1.5">
        {(["mainboard", "sideboard", "battlefields"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTabChange(t)}
            className={`font-mono rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
              tab === t
                ? "bg-[#00E5FF] text-[#0B0D14]"
                : "bg-[#0B0D14] text-slate-300 hover:bg-[#1E2235]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex flex-1 gap-2 sm:max-w-md">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search legal cards..."
            className="w-full rounded-lg border border-[#262B40] bg-[#0B0D14] py-1.5 pr-3 pl-9 text-xs text-white focus:border-[#00E5FF] focus:outline-none"
          />
        </div>
        {tab !== "battlefields" && (
          <select
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value)}
            className="rounded-lg border border-[#262B40] bg-[#0B0D14] px-2.5 py-1.5 text-xs text-slate-200"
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
