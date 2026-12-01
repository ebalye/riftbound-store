import { Minus, Plus } from "lucide-react";
import type { RuneDomain } from "@/types/catalog";
import { RUNE_STYLES } from "@/lib/catalog/rune-styles";
import { RUNE_DECK_SIZE } from "@/lib/deckbuilder/rules";

interface RuneDeckControlsProps {
  domains: RuneDomain[];
  runes: Partial<Record<RuneDomain, number>>;
  runeCount: number;
  onAdjust: (domain: RuneDomain, delta: number) => void;
}

export function RuneDeckControls({
  domains,
  runes,
  runeCount,
  onAdjust,
}: RuneDeckControlsProps) {
  if (domains.length === 0) return null;

  return (
    <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-mono text-xs font-semibold text-slate-300 uppercase">
          Rune Deck Distribution
        </h3>
        <span
          className={`font-mono text-xs font-bold ${
            runeCount === RUNE_DECK_SIZE ? "text-emerald-400" : "text-[#F5B841]"
          }`}
        >
          {runeCount} / {RUNE_DECK_SIZE} Runes
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {domains.map((domain) => {
          const style = RUNE_STYLES[domain];
          const count = runes[domain] ?? 0;
          return (
            <div
              key={domain}
              className="flex items-center justify-between rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2"
            >
              <span className="text-sm font-semibold text-white">
                {style?.label ?? domain} Rune
              </span>
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled={count <= 0}
                  onClick={() => onAdjust(domain, -1)}
                  className="rounded border border-[#262B40] p-1 text-slate-300 hover:border-[#00E5FF] disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono w-6 text-center text-sm font-bold text-[#00E5FF]">
                  {count}
                </span>
                <button
                  type="button"
                  disabled={runeCount >= RUNE_DECK_SIZE}
                  onClick={() => onAdjust(domain, 1)}
                  className="rounded border border-[#262B40] p-1 text-slate-300 hover:border-[#00E5FF] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
