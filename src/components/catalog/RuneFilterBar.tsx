import { RUNE_DOMAINS, type RuneDomain } from "@/types/catalog";
import { RUNE_STYLES } from "@/lib/catalog/rune-styles";

interface RuneFilterBarProps {
  selected: RuneDomain[];
  onToggle: (rune: RuneDomain) => void;
}

export function RuneFilterBar({ selected, onToggle }: RuneFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {RUNE_DOMAINS.map((rune) => {
        const active = selected.includes(rune);
        const style = RUNE_STYLES[rune];
        return (
          <button
            key={rune}
            type="button"
            onClick={() => onToggle(rune)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              active
                ? style.activeClass
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
            }`}
          >
            {style.label}
          </button>
        );
      })}
    </div>
  );
}
