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
    <div className="space-y-4 rounded-2xl border border-zinc-800 bg-[#0A0A0B] p-4 text-white">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search cards for sale by name or code..."
            className="w-full rounded-full border border-zinc-800 bg-[#111113] py-2 pr-9 pl-9 text-sm text-white placeholder-zinc-500 focus:border-white focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          value={condition}
          onChange={(e) => onConditionChange(e.target.value)}
          className="rounded-full border border-zinc-800 bg-[#111113] px-4 py-2 text-xs font-medium text-zinc-200 focus:border-white focus:outline-none"
        >
          <option value="all">All Conditions</option>
          <option value="Near Mint">Near Mint</option>
          <option value="Lightly Played">Lightly Played</option>
          <option value="Moderately Played">Moderately Played</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="rounded-full border border-zinc-800 bg-[#111113] px-4 py-2 text-xs font-medium text-zinc-200 focus:border-white focus:outline-none"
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
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-white text-black"
                    : "bg-[#111113] text-zinc-300 ring-1 ring-zinc-800 hover:text-white"
                }`}
              >
                {style.label}
              </button>
            );
          })}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
          <input
            type="checkbox"
            checked={showSoldOut}
            onChange={onToggleSoldOut}
            className="h-4 w-4 rounded border-zinc-700 accent-white"
          />
          Show Sold Out
        </label>
      </div>
    </div>
  );
}
