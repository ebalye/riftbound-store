import { Play, ShoppingBag } from "lucide-react";
import type { DeckState } from "@/types/deck";
import { computeDeckCurve, ENERGY_BUCKETS } from "@/lib/deckbuilder/curve";

interface DeckAnalyticsBarProps {
  deck: DeckState;
  onTestHand: () => void;
  onBuyMissing: () => void;
  buyNotice: string | null;
}

export function DeckAnalyticsBar({
  deck,
  onTestHand,
  onBuyMissing,
  buyNotice,
}: DeckAnalyticsBarProps) {
  const { curve, units, spells, gear, maxBucket, hasCards } =
    computeDeckCurve(deck);

  return (
    <div className="space-y-1.5 rounded-xl border border-zinc-800 bg-[#111113] px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="grid h-6 w-28 grid-cols-7 items-end gap-1 rounded bg-[#09090B] px-1 py-0.5">
            {ENERGY_BUCKETS.map((b) => {
              const count = curve[b] ?? 0;
              const pct = Math.round((count / maxBucket) * 100);
              return (
                <div
                  key={b}
                  title={`Energy ${b}: ${count}`}
                  className="w-full rounded-xs bg-white/85"
                  style={{ height: `${count > 0 ? Math.max(15, pct) : 8}%` }}
                />
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-zinc-300">
            {units}U · {spells}S · {gear}G
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!hasCards}
            onClick={onTestHand}
            className="font-mono inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#09090B] px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:border-white disabled:opacity-40"
          >
            <Play className="h-3 w-3 text-white" />
            Test Hand
          </button>
          <button
            type="button"
            disabled={!hasCards}
            onClick={onBuyMissing}
            className="font-mono inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-black hover:bg-zinc-200 disabled:opacity-40"
          >
            <ShoppingBag className="h-3 w-3" />
            Buy Missing
          </button>
        </div>
      </div>

      {buyNotice && <p className="font-mono text-[11px] text-white">{buyNotice}</p>}
    </div>
  );
}
