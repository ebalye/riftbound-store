import { useCallback, useEffect, useState } from "react";
import { BarChart3, Hand, Plus, Shuffle, Zap } from "lucide-react";
import type { CatalogCard, RuneDomain } from "@/types/catalog";
import type { DeckState } from "@/types/deck";
import type { DeckAnalytics, CurveBucket } from "@/lib/deckbuilder/analytics";
import { RUNE_STYLES } from "@/lib/catalog/rune-styles";
import { CardImage } from "@/components/ui/CardImage";

interface DeckAnalyticsSidebarProps {
  deck: DeckState;
  analytics: DeckAnalytics;
  onCardClick: (card: CatalogCard) => void;
}

function StackedBarChart({
  title,
  subtitle,
  buckets,
  maxTotal,
}: {
  title: string;
  subtitle: string;
  buckets: CurveBucket[];
  maxTotal: number;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
          <Zap className="h-3.5 w-3.5 text-zinc-400" />
          {title}
        </span>
        <span className="font-mono text-[11px] text-zinc-400">{subtitle}</span>
      </div>

      <div className="flex h-24 items-end gap-1.5 pt-4">
        {buckets.map((bucket) => {
          const heightPct = maxTotal > 0 ? Math.round((bucket.total / maxTotal) * 100) : 0;
          const entries = Object.entries(bucket.byDomain) as Array<[RuneDomain | "neutral", number]>;
          return (
            <div key={bucket.label} className="flex flex-1 flex-col items-center gap-1">
              <span className="font-mono text-[10px] font-semibold text-zinc-300">
                {bucket.total > 0 ? bucket.total : ""}
              </span>
              <div
                className="flex w-full max-w-[20px] flex-col-reverse overflow-hidden rounded-t bg-zinc-900"
                style={{ height: `${Math.max(bucket.total > 0 ? 10 : 2, heightPct * 0.65)}%` }}
              >
                {entries.map(([dom, cnt]) => {
                  const segPct = bucket.total > 0 ? (cnt / bucket.total) * 100 : 0;
                  const bg = dom === "neutral" ? "#71717a" : RUNE_STYLES[dom]?.color ?? "#a1a1aa";
                  return (
                    <div
                      key={dom}
                      style={{ height: `${segPct}%`, backgroundColor: bg }}
                    />
                  );
                })}
              </div>
              <span className="font-mono text-[10px] text-zinc-500">{bucket.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function buildShuffledLibrary(deck: DeckState): CatalogCard[] {
  const pool: CatalogCard[] = [];
  for (const entry of deck.mainboard) {
    for (let i = 0; i < entry.quantity; i++) pool.push(entry.card);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function DeckAnalyticsSidebar({
  deck,
  analytics,
  onCardClick,
}: DeckAnalyticsSidebarProps) {
  const [tab, setTab] = useState<"stats" | "hands">("stats");
  const [library, setLibrary] = useState<CatalogCard[]>([]);
  const [hand, setHand] = useState<CatalogCard[]>([]);

  const dealHand = useCallback(() => {
    const shuffled = buildShuffledLibrary(deck);
    setHand(shuffled.slice(0, 4));
    setLibrary(shuffled.slice(4));
  }, [deck]);

  useEffect(() => {
    if (tab === "hands" && hand.length === 0 && deck.mainboard.length > 0) {
      dealHand();
    }
  }, [tab, hand.length, deck.mainboard.length, dealHand]);

  const drawOne = () => {
    if (library.length === 0) return;
    setHand((prev) => [...prev, library[0]]);
    setLibrary((prev) => prev.slice(1));
  };

  return (
    <aside className="space-y-4 lg:sticky lg:top-36 lg:self-start">
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-zinc-800">
          <button
            type="button"
            onClick={() => setTab("stats")}
            className={`inline-flex items-center justify-center gap-1.5 border-b-2 py-3 text-xs font-semibold transition ${
              tab === "stats"
                ? "border-white text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Stats
          </button>
          <button
            type="button"
            onClick={() => setTab("hands")}
            className={`inline-flex items-center justify-center gap-1.5 border-b-2 py-3 text-xs font-semibold transition ${
              tab === "hands"
                ? "border-white text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Hand className="h-3.5 w-3.5" />
            Hands
          </button>
        </div>

        {tab === "stats" ? (
          <div className="space-y-3 p-4">
            {/* Top 3-stat strip */}
            <div className="grid grid-cols-3 divide-x divide-zinc-800 rounded-xl border border-zinc-800 bg-[#09090B] py-3 text-center">
              <div>
                <p className="font-display text-lg font-bold text-white">
                  {analytics.totalMainCards}
                </p>
                <p className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                  Cards
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-white">
                  {analytics.avgEnergy}
                </p>
                <p className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                  Avg Energy
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-bold text-white">
                  {analytics.avgPower}
                </p>
                <p className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                  Avg Power
                </p>
              </div>
            </div>

            <StackedBarChart
              title="Energy curve"
              subtitle={`AVG ${analytics.avgEnergy}`}
              buckets={analytics.energyCurve}
              maxTotal={analytics.maxEnergyCount}
            />

            <StackedBarChart
              title="Power curve"
              subtitle={`AVG ${analytics.avgPower}`}
              buckets={analytics.powerCurve}
              maxTotal={analytics.maxPowerCount}
            />

            {/* Domains */}
            <div className="space-y-2.5 rounded-xl border border-zinc-800 bg-[#09090B] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-200">Domains</span>
                <span className="font-mono text-[10px] text-zinc-400 uppercase">
                  {analytics.domainCounts.length} Active
                </span>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-900">
                {analytics.domainCounts.map((d) => {
                  const pct =
                    analytics.totalDomainPips > 0
                      ? (d.count / analytics.totalDomainPips) * 100
                      : 0;
                  return (
                    <div
                      key={d.domain}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: RUNE_STYLES[d.domain].color,
                      }}
                    />
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                {analytics.domainCounts.map((d) => (
                  <div key={d.domain} className="flex items-center gap-1.5 text-xs">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: RUNE_STYLES[d.domain].color }}
                    />
                    <span className="text-zinc-300">{RUNE_STYLES[d.domain].label}</span>
                    <span className="font-mono text-zinc-500">{d.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Card types */}
            <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#09090B] p-4">
              <span className="text-xs font-semibold text-zinc-200">Card types</span>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="rounded-lg border border-zinc-800/80 bg-[#111113] py-2">
                  <p className="font-mono text-sm font-bold text-white">
                    {analytics.typeCounts.unit}
                  </p>
                  <p className="font-mono text-[10px] text-zinc-500 uppercase">Units</p>
                </div>
                <div className="rounded-lg border border-zinc-800/80 bg-[#111113] py-2">
                  <p className="font-mono text-sm font-bold text-white">
                    {analytics.typeCounts.spell}
                  </p>
                  <p className="font-mono text-[10px] text-zinc-500 uppercase">Spells</p>
                </div>
                <div className="rounded-lg border border-zinc-800/80 bg-[#111113] py-2">
                  <p className="font-mono text-sm font-bold text-white">
                    {analytics.typeCounts.gear}
                  </p>
                  <p className="font-mono text-[10px] text-zinc-500 uppercase">Gear</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-zinc-400">
                {library.length} cards in deck
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={dealHand}
                  className="font-mono inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-black hover:bg-zinc-200"
                >
                  <Shuffle className="h-3 w-3" />
                  Mulligan
                </button>
                <button
                  type="button"
                  disabled={library.length === 0}
                  onClick={drawOne}
                  className="font-mono inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-[#09090B] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-white disabled:opacity-40"
                >
                  <Plus className="h-3 w-3" />
                  Draw
                </button>
              </div>
            </div>

            {hand.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-800 bg-[#09090B] p-6 text-center text-xs text-zinc-500">
                Add cards to Main Deck to test opening hands.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {hand.map((card, i) => (
                  <button
                    key={`${card.slug}-${i}`}
                    type="button"
                    onClick={() => onCardClick(card)}
                    className="overflow-hidden rounded-lg border border-zinc-800 bg-[#09090B] transition hover:border-zinc-500"
                  >
                    <div className="aspect-[5/7]">
                      <CardImage
                        src={card.imageUrl}
                        alt={card.name}
                        variant="240w"
                        srcSetVariants={["240w", "400w"]}
                        sizes="150px"
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
