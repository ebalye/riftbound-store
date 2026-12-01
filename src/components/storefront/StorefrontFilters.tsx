import { Search, X } from "lucide-react";
import { RUNE_DOMAINS, type RuneDomain } from "@/types/catalog";
import { RUNE_STYLES } from "@/lib/catalog/rune-styles";

interface StorefrontFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  selectedRunes: RuneDomain[];
  onToggleRune: (rune: RuneDomain) => void;
  condition: string;
  onConditionChange: (val: string) => void;
  sortBy: string;
  onSortChange: (val: string) => void;
  showSoldOut: boolean;
  onToggleSoldOut: () => void;
}

export function StorefrontFilters({
  search,
  onSearchChange,
  selectedRunes,
  onToggleRune,
  condition,
  onConditionChange,
  sortBy,
  onSortChange,
  showSoldOut,
  onToggleSoldOut,
}: StorefrontFiltersProps) {
  return (
    <div className="space-y-4 rounded-xl border border-[#1E2235] bg-[#131624] p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search cards for sale by name or code..."
            className="w-full rounded-lg border border-[#262B40] bg-[#0B0D14] py-2 pr-9 pl-9 text-sm text-white placeholder-slate-500 focus:border-[#00E5FF] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          value={condition}
          onChange={(e) => onConditionChange(e.target.value)}
          className="rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-amber-400 focus:outline-none"
        >
          <option value="all">All Conditions</option>
          <option value="Near Mint">Near Mint</option>
          <option value="Lightly Played">Lightly Played</option>
          <option value="Moderately Played">Moderately Played</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-amber-400 focus:outline-none"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="energy">Energy</option>
          <option value="might">Might</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {RUNE_DOMAINS.map((rune) => {
            const active = selectedRunes.includes(rune);
            const style = RUNE_STYLES[rune];
            return (
              <button
                key={rune}
                type="button"
                onClick={() => onToggleRune(rune)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? style.activeClass
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                {style.label}
              </button>
            );
          })}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={showSoldOut}
            onChange={onToggleSoldOut}
            className="h-4 w-4 rounded border-slate-600 accent-amber-400"
          />
          Show Sold Out
        </label>
      </div>
    </div>
  );
}
