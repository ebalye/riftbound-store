import { BarChart3, Play, ShoppingBag } from "lucide-react";
import type { DeckState } from "@/types/deck";
import { computeDeckCurve, ENERGY_BUCKETS } from "@/lib/deckbuilder/curve";

interface DeckAnalyticsBarProps {
  deck: DeckState;
  compact: boolean;
  onExpand: () => void;
  onTestHand: () => void;
  onBuyMissing: () => void;
  buyNotice: string | null;
}

export function DeckAnalyticsBar({
  deck,
  compact,
  onExpand,
  onTestHand,
  onBuyMissing,
  buyNotice,
}: DeckAnalyticsBarProps) {
  const { curve, units, spells, gear, maxBucket, hasCards } =
    computeDeckCurve(deck);

  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1E2235] bg-[#131624] px-3 py-2 transition-all">
        <button
          type="button"
          onClick={onExpand}
          title="Click to expand Energy Curve"
          className="flex items-center gap-3 text-left transition hover:opacity-85"
        >
          <div className="grid h-6 w-28 grid-cols-7 items-end gap-1 rounded bg-[#0B0D14] px-1 py-0.5">
            {ENERGY_BUCKETS.map((b) => {
              const count = curve[b] ?? 0;
              const pct = Math.round((count / maxBucket) * 100);
              return (
                <div
                  key={b}
                  className="w-full rounded-xs bg-[#00E5FF]/85"
                  style={{ height: `${count > 0 ? Math.max(15, pct) : 8}%` }}
                />
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-slate-300">
            {units}U · {spells}S · {gear}G
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!hasCards}
            onClick={onTestHand}
            className="font-mono inline-flex items-center gap-1 rounded-lg border border-[#262B40] bg-[#0B0D14] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#00E5FF] disabled:opacity-40"
          >
            <Play className="h-3 w-3 text-[#00E5FF]" />
            Test Hand
          </button>
          <button
            type="button"
            disabled={!hasCards}
            onClick={onBuyMissing}
            className="font-mono inline-flex items-center gap-1 rounded-lg bg-[#F5B841] px-2.5 py-1 text-[11px] font-bold text-[#0B0D14] hover:brightness-110 disabled:opacity-40"
          >
            <ShoppingBag className="h-3 w-3" />
            Buy Missing
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#1E2235] bg-[#131624] p-4 transition-all">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#00E5FF]" />
          <span className="font-mono text-xs font-semibold text-slate-300 uppercase">
            Energy Curve · {units} Units · {spells} Spells · {gear} Gear
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!hasCards}
            onClick={onTestHand}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#00E5FF] disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5 text-[#00E5FF]" />
            Test Hand
          </button>
          <button
            type="button"
            disabled={!hasCards}
            onClick={onBuyMissing}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-[#F5B841] px-3 py-1.5 text-xs font-bold text-[#0B0D14] hover:brightness-110 disabled:opacity-40"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Buy Missing Cards
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 items-end gap-2 pt-1">
        {ENERGY_BUCKETS.map((b) => {
          const count = curve[b] ?? 0;
          const pct = Math.round((count / maxBucket) * 100);
          return (
            <div key={b} className="flex flex-col items-center gap-1">
              <span className="font-mono text-[10px] text-slate-400">{count}</span>
              <div className="flex h-14 w-full items-end rounded bg-[#0B0D14] p-0.5">
                <div
                  className="w-full rounded-xs bg-[#00E5FF]/80 transition-all"
                  style={{ height: `${count > 0 ? Math.max(12, pct) : 0}%` }}
                />
              </div>
              <span className="font-mono text-[10px] font-semibold text-slate-300">{b}</span>
            </div>
          );
        })}
      </div>

      {buyNotice && <p className="font-mono text-xs text-[#00E5FF]">{buyNotice}</p>}
    </div>
  );
}
