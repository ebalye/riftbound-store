import { CheckCircle2, Globe, Link2, Lock, AlertTriangle } from "lucide-react";
import type { DeckState, DeckValidationResult, DeckVisibility } from "@/types/deck";
import { RuneBadge } from "@/components/icons/RuneBadge";
import { formatPhp } from "@/lib/format";
import { formatRelativeTime } from "@/lib/deckbuilder/export-deck";
import { getCardImageUrl } from "@/lib/catalog/card-image";

interface DeckHeroBannerProps {
  deck: DeckState;
  validation: DeckValidationResult;
  estimatedValuePhp: number;
  authorLabel?: string;
  isOwner: boolean;
  onCycleVisibility?: () => void;
}

const VISIBILITY_META: Record<
  DeckVisibility,
  { label: string; icon: typeof Lock; cls: string }
> = {
  private: {
    label: "PRIVATE",
    icon: Lock,
    cls: "border-zinc-700 bg-zinc-900/90 text-zinc-300",
  },
  unlisted: {
    label: "UNLISTED",
    icon: Link2,
    cls: "border-zinc-700 bg-zinc-900/90 text-zinc-200",
  },
  public: {
    label: "PUBLIC",
    icon: Globe,
    cls: "border-white/30 bg-white/10 text-white",
  },
};

export function DeckHeroBanner({
  deck,
  validation,
  estimatedValuePhp,
  authorLabel = "Personal Deck",
  isOwner,
  onCycleVisibility,
}: DeckHeroBannerProps) {
  const visibility: DeckVisibility =
    deck.visibility ?? (deck.isPublic ? "public" : "unlisted");
  const vis = VISIBILITY_META[visibility];
  const VisIcon = vis.icon;
  const backdropUrl = getCardImageUrl(deck.legend?.imageUrl, "400w");
  const latestVersion = deck.versions?.[deck.versions.length - 1]?.version;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
      {backdropUrl && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-20 blur-2xl"
          style={{ backgroundImage: `url(${backdropUrl})` }}
        />
      )}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/90 via-[#09090B]/80 to-[#09090B]/70"
      />

      <div className="relative flex flex-col gap-3 px-5 py-6 sm:px-7 sm:py-7">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {deck.name}
          </h1>

          {isOwner && onCycleVisibility ? (
            <button
              type="button"
              onClick={onCycleVisibility}
              title="Click to cycle visibility (Private / Unlisted / Public)"
              className={`font-mono inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold tracking-wider transition hover:border-white ${vis.cls}`}
            >
              <VisIcon className="h-3 w-3" />
              {vis.label}
            </button>
          ) : (
            <span
              className={`font-mono inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold tracking-wider ${vis.cls}`}
            >
              <VisIcon className="h-3 w-3" />
              {vis.label}
            </span>
          )}

          {latestVersion && (
            <span className="font-mono rounded-md border border-zinc-700 bg-zinc-900/90 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
              v{latestVersion}
            </span>
          )}

          <span className="font-mono text-xs text-zinc-400">
            by <span className="text-zinc-200">{authorLabel}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(deck.legend?.domains ?? []).map((domain) => (
              <RuneBadge key={domain} domain={domain} />
            ))}
          </div>

          {validation.valid ? (
            <span className="font-mono inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Legal
            </span>
          ) : (
            <span
              title={validation.errors.join(" · ")}
              className="font-mono inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Incomplete ({validation.mainCount}/40)
            </span>
          )}

          <span className="font-mono text-zinc-400">
            Updated {formatRelativeTime(deck.updatedAt)}
          </span>

          <span className="font-mono text-zinc-400">
            Deck Value:{" "}
            <span className="font-semibold text-white">
              {estimatedValuePhp > 0 ? formatPhp(estimatedValuePhp) : "—"}
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
