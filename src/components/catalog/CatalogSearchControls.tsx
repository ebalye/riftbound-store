import { Camera, Search, X } from "lucide-react";
import { RuneFilterBar } from "@/components/catalog/RuneFilterBar";
import type { CatalogSortField, RuneDomain, SortDirection } from "@/types/catalog";

interface CatalogSearchControlsProps {
  search: string;
  onSearchChange: (val: string) => void;
  runes: RuneDomain[];
  onToggleRune: (rune: RuneDomain) => void;
  sortBy: CatalogSortField;
  sortDir: SortDirection;
  onSortChange: (value: string) => void;
  onlyForSale: boolean;
  onOnlyForSaleChange: (checked: boolean) => void;
  onOpenScanner: () => void;
}

export function CatalogSearchControls({
  search,
  onSearchChange,
  runes,
  onToggleRune,
  sortBy,
  sortDir,
  onSortChange,
  onlyForSale,
  onOnlyForSaleChange,
  onOpenScanner,
}: CatalogSearchControlsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-[#1E2235] bg-[#131624] p-4">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search card name or description (e.g. 'Annie', 'Bonus Damage')..."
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
          value={`${sortBy}:${sortDir}`}
          onChange={(e) => onSortChange(e.target.value)}
          className="rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-amber-400 focus:outline-none"
        >
          <option value="name:asc">Name (A → Z)</option>
          <option value="name:desc">Name (Z → A)</option>
          <option value="energy:asc">Energy (Low → High)</option>
          <option value="energy:desc">Energy (High → Low)</option>
          <option value="might:asc">Might (Low → High)</option>
          <option value="might:desc">Might (High → Low)</option>
        </select>

        <button
          type="button"
          onClick={onOpenScanner}
          className="font-mono inline-flex items-center justify-center gap-2 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3.5 py-2 text-xs font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/20"
        >
          <Camera className="h-4 w-4" />
          Scan Card
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <RuneFilterBar selected={runes} onToggle={onToggleRune} />
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={onlyForSale}
            onChange={(e) => onOnlyForSaleChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-600 accent-amber-400"
          />
          In Stock Only
        </label>
      </div>
    </div>
  );
}
