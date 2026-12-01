import { useMemo, useState } from "react";
import { ArrowLeftRight, ChevronDown, ChevronUp, ChevronsUpDown, X } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import type { DeckVersion } from "@/types/deck";
import { computeSnapshotDiff, type DeckDiffResult, type DiffCardEntry } from "@/lib/deckbuilder/versions";
import { formatRelativeTime } from "@/lib/deckbuilder/export-deck";
import { CardImage } from "@/components/ui/CardImage";
import { RUNE_STYLES } from "@/lib/catalog/rune-styles";

interface DeckVersionsSectionProps {
  versions: DeckVersion[];
  deckName: string;
  authorLabel?: string;
  onCardClick: (card: CatalogCard) => void;
}

function DiffCardTile({
  entry,
  variant,
  onCardClick,
}: {
  entry: DiffCardEntry;
  variant: "added" | "removed";
  onCardClick: (card: CatalogCard) => void;
}) {
  const borderCls =
    variant === "added"
      ? "border-emerald-500/70"
      : "border-rose-500/70";
  const badgeText = variant === "added" ? `+${entry.quantity}` : `-${entry.quantity}`;
  const badgeCls =
    variant === "added"
      ? "bg-emerald-950/95 text-emerald-300 border-emerald-500/50"
      : "bg-rose-950/95 text-rose-300 border-rose-500/50";

  if (!entry.card) {
    const color = entry.runeDomain ? RUNE_STYLES[entry.runeDomain]?.color : "#a1a1aa";
    return (
      <div
        className={`relative flex aspect-[5/7] w-20 flex-col items-center justify-center rounded-lg border bg-[#09090B] p-2 text-center ${borderCls}`}
      >
        <span
          className="mb-1.5 h-5 w-5 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="text-[10px] font-medium text-zinc-200">{entry.name}</span>
        <span
          className={`font-mono absolute bottom-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${badgeCls}`}
        >
          {badgeText}
        </span>
      </div>
    );
  }

  const isBattlefield = entry.card.types.includes("battlefield");

  return (
    <button
      type="button"
      onClick={() => onCardClick(entry.card!)}
      className={`group relative overflow-hidden rounded-lg border bg-[#09090B] transition hover:scale-[1.03] ${
        isBattlefield ? "aspect-[7/5] w-28" : "aspect-[5/7] w-20"
      } ${borderCls}`}
    >
      <CardImage
        src={entry.card.imageUrl}
        alt={entry.name}
        variant="240w"
        srcSetVariants={["240w", "400w"]}
        sizes={isBattlefield ? "112px" : "80px"}
      />
      <span
        className={`font-mono absolute bottom-1 left-1/2 -translate-x-1/2 rounded border px-1.5 py-0.5 text-[10px] font-bold ${badgeCls}`}
      >
        {badgeText}
      </span>
    </button>
  );
}

function DiffPanel({
  diff,
  onCardClick,
}: {
  diff: DeckDiffResult;
  onCardClick: (card: CatalogCard) => void;
}) {
  const removedZones = diff.byZone.filter((z) => z.removed.length > 0);
  const addedZones = diff.byZone.filter((z) => z.added.length > 0);

  return (
    <div className="grid gap-4 rounded-xl border border-zinc-800/90 bg-[#09090B] p-4 md:grid-cols-2">
      {/* Removed */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="font-mono rounded border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 text-[11px] font-bold text-rose-300">
            - {diff.removedCount}
          </span>
          <span className="font-mono text-xs font-semibold tracking-wider text-zinc-300 uppercase">
            Cards Removed
          </span>
        </div>
        {removedZones.length === 0 ? (
          <p className="text-xs text-zinc-500">No cards removed</p>
        ) : (
          <div className="space-y-3">
            {removedZones.map((z) => (
              <div key={`rem-${z.zone}`} className="space-y-1.5">
                <p className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                  {z.label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {z.removed.map((entry) => (
                    <DiffCardTile
                      key={`rem-${z.zone}-${entry.key}`}
                      entry={entry}
                      variant="removed"
                      onCardClick={onCardClick}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Added */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="font-mono rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
            + {diff.addedCount}
          </span>
          <span className="font-mono text-xs font-semibold tracking-wider text-zinc-300 uppercase">
            Cards Added
          </span>
        </div>
        {addedZones.length === 0 ? (
          <p className="text-xs text-zinc-500">No cards added</p>
        ) : (
          <div className="space-y-3">
            {addedZones.map((z) => (
              <div key={`add-${z.zone}`} className="space-y-1.5">
                <p className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                  {z.label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {z.added.map((entry) => (
                    <DiffCardTile
                      key={`add-${z.zone}-${entry.key}`}
                      entry={entry}
                      variant="added"
                      onCardClick={onCardClick}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DeckVersionsSection({
  versions,
  deckName,
  authorLabel = "Personal Deck",
  onCardClick,
}: DeckVersionsSectionProps) {
  const ordered = useMemo(
    () => [...versions].sort((a, b) => b.version - a.version),
    [versions],
  );
  const latest = ordered[0];

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    latest ? { [latest.id]: true } : {},
  );
  const [compareMode, setCompareMode] = useState(false);
  const [fromId, setFromId] = useState<string>(() => ordered[0]?.id ?? "");
  const [toId, setToId] = useState<string>(() => ordered[1]?.id ?? ordered[0]?.id ?? "");

  const allExpanded = ordered.length > 0 && ordered.every((v) => expandedIds[v.id]);

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const v of ordered) next[v.id] = true;
      setExpandedIds(next);
    }
  };

  const enterCompare = () => {
    if (ordered.length < 2) return;
    setFromId(ordered[0].id);
    setToId(ordered[1].id);
    setCompareMode(true);
  };

  const fromVersion = ordered.find((v) => v.id === fromId) ?? ordered[0];
  const toVersion = ordered.find((v) => v.id === toId) ?? ordered[1] ?? ordered[0];

  const compareDiff = useMemo(() => {
    if (!compareMode || !fromVersion || !toVersion) return null;
    return computeSnapshotDiff(fromVersion.snapshot, toVersion.snapshot);
  }, [compareMode, fromVersion, toVersion]);

  const handleVersionCardClick = (v: DeckVersion) => {
    if (compareMode) {
      if (v.id === fromId || v.id === toId) return;
      setToId(fromId);
      setFromId(v.id);
      return;
    }
    setExpandedIds((prev) => ({ ...prev, [v.id]: !prev[v.id] }));
  };

  return (
    <section id="versions" className="scroll-mt-36 space-y-4 pb-12">
      <div className="border-b border-zinc-800 pb-3">
        <h2 className="font-display text-lg font-bold tracking-wider text-white uppercase">
          Versions
        </h2>
        <div className="mt-1 h-0.5 w-8 bg-white" />
      </div>

      {/* Summary / Compare Header Bar */}
      {compareMode && fromVersion && toVersion ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-700 bg-[#111113] px-4 py-3">
          <div>
            <p className="text-sm font-bold text-white">Compare versions</p>
            <p className="font-mono text-xs text-zinc-400">
              Comparing v{fromVersion.version} → v{toVersion.version} (click any version below to select)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFromId(toVersion.id);
                setToId(fromVersion.id);
              }}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#09090B] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-white"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Swap
            </button>
            <button
              type="button"
              onClick={() => setCompareMode(false)}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#09090B] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-white"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-[#111113] px-4 py-3">
          <div className="font-mono flex flex-wrap items-center gap-4 text-xs text-zinc-400">
            <span>
              CURRENT{" "}
              <span className="font-bold text-white">
                v{latest?.version ?? 1}
              </span>
            </span>
            <span className="text-zinc-700">|</span>
            <span>
              VERSIONS <span className="font-bold text-white">{ordered.length}</span>
            </span>
            {latest && (
              <>
                <span className="text-zinc-700">|</span>
                <span>
                  UPDATED{" "}
                  <span className="font-bold text-white">
                    {formatRelativeTime(latest.createdAt)}
                  </span>
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleAll}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
            >
              <ChevronsUpDown className="h-3.5 w-3.5" />
              {allExpanded ? "Collapse all" : "Expand all"}
            </button>
            <button
              type="button"
              disabled={ordered.length < 2}
              onClick={enterCompare}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500 disabled:opacity-40"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Compare
            </button>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="relative space-y-3 pl-6">
        <div
          aria-hidden
          className="absolute top-5 bottom-5 left-2.5 w-px bg-zinc-800"
        />

        {ordered.map((v, idx) => {
          const prevVersion = ordered[idx + 1];
          const diff = prevVersion
            ? computeSnapshotDiff(prevVersion.snapshot, v.snapshot)
            : null;
          const isLatest = idx === 0;
          const isInitial = v.version === 1;
          const isExpanded = !compareMode && Boolean(expandedIds[v.id]);
          const isFrom = compareMode && fromId === v.id;
          const isTo = compareMode && toId === v.id;

          return (
            <div key={v.id} className="relative">
              <span
                aria-hidden
                className={`absolute top-5 -left-[19px] h-2.5 w-2.5 rounded-full border-2 ${
                  isLatest
                    ? "border-white bg-white"
                    : "border-zinc-600 bg-[#09090B]"
                }`}
              />

              <div
                className={`overflow-hidden rounded-xl border bg-[#111113] transition ${
                  isFrom || isTo ? "border-white/60" : "border-zinc-800"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleVersionCardClick(v)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-zinc-900/40"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono rounded-md border px-2 py-1 text-xs font-bold ${
                        isLatest
                          ? "border-white/30 bg-white/10 text-white"
                          : "border-zinc-800 bg-zinc-900 text-zinc-300"
                      }`}
                    >
                      v{v.version}
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-white">
                          {v.label || (isInitial ? deckName : "Deck Update")}
                        </span>
                        {isLatest && (
                          <span className="font-mono rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-black uppercase">
                            Latest
                          </span>
                        )}
                        {isInitial && (
                          <span className="font-mono rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-400">
                            Initial
                          </span>
                        )}
                        {isFrom && (
                          <span className="font-mono rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-black">
                            From
                          </span>
                        )}
                        {isTo && (
                          <span className="font-mono rounded border border-white/40 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            To
                          </span>
                        )}
                      </div>
                      <p className="font-mono mt-0.5 text-[11px] text-zinc-400">
                        {diff && diff.summaryParts.length > 0
                          ? diff.summaryParts.join(" · ")
                          : isInitial
                            ? "Initial version"
                            : "No card changes"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-zinc-400">
                      {authorLabel} · {formatRelativeTime(v.createdAt)}
                    </span>
                    {!compareMode &&
                      (isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-zinc-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-zinc-400" />
                      ))}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-zinc-800 p-4">
                    {diff ? (
                      <DiffPanel diff={diff} onCardClick={onCardClick} />
                    ) : (
                      <p className="text-xs text-zinc-400">
                        Initial snapshot created with{" "}
                        {(v.snapshot.chosenChampion ? 1 : 0) +
                          v.snapshot.mainboard.reduce((s, e) => s + e.quantity, 0)}{" "}
                        main deck cards.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Compare Diff Output */}
      {compareMode && compareDiff && fromVersion && toVersion && (
        <div className="space-y-3 rounded-2xl border border-zinc-800 bg-[#111113] p-5">
          <p className="font-display text-sm font-bold text-white">
            Comparing v{fromVersion.version} → v{toVersion.version}
          </p>
          <DiffPanel diff={compareDiff} onCardClick={onCardClick} />
        </div>
      )}
    </section>
  );
}
