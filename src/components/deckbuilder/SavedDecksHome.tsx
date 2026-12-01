import { useRef } from "react";
import { Layers, Plus, Trash2 } from "lucide-react";
import type { DeckState } from "@/types/deck";
import { validateDeck } from "@/lib/deckbuilder/rules";
import { useStaggerGrid } from "@/hooks/useGsapAnimations";
import { RuneBadge } from "@/components/icons/RuneBadge";

interface SavedDecksHomeProps {
  decks: DeckState[];
  onCreateNew: () => void;
  onOpenDeck: (id: string) => void;
  onDeleteDeck: (id: string) => void;
}

export function SavedDecksHome({
  decks,
  onCreateNew,
  onOpenDeck,
  onDeleteDeck,
}: SavedDecksHomeProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  useStaggerGrid(gridRef, "[data-gsap-card]", decks.length);

  if (decks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-[#111113] px-6 py-16 text-center">
        <Layers className="mb-3 h-10 w-10 text-zinc-300" />
        <h2 className="font-display text-xl font-bold text-white">
          No Decks Built Yet
        </h2>
        <p className="mt-1 max-w-md text-sm text-zinc-400">
          Pick a Legend and matching Chosen Champion, then build your 40-card
          Main Deck, 12 Runes, and 3 Battlefields.
        </p>
        <button
          type="button"
          onClick={onCreateNew}
          className="font-mono mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-black transition hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" />
          Create New Deck
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-zinc-400 uppercase">
          Your Saved Decks ({decks.length})
        </p>
        <button
          type="button"
          onClick={onCreateNew}
          className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" />
          Create New Deck
        </button>
      </div>

      <div ref={gridRef} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {decks.map((deck) => {
          const v = validateDeck(deck);
          const latestVersion = deck.versions?.[deck.versions.length - 1]?.version;
          return (
            <div
              key={deck.id}
              data-gsap-card
              className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113] transition hover:border-zinc-500"
            >
              <button
                type="button"
                onClick={() => onOpenDeck(deck.id)}
                className="flex gap-3 p-4 text-left"
              >
                <div className="h-24 w-17 shrink-0 overflow-hidden rounded-lg border border-zinc-800 bg-[#09090B]">
                  {deck.legend?.imageUrl && (
                    <img
                      src={deck.legend.imageUrl}
                      alt={deck.legend.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display truncate text-base font-bold text-white">
                      {deck.name}
                    </h3>
                    {latestVersion && (
                      <span className="font-mono shrink-0 rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-300">
                        v{latestVersion}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-zinc-400">
                    {deck.legend?.name ?? "No Legend"} ·{" "}
                    {deck.chosenChampion?.name ?? "No Champion"}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {(deck.legend?.domains ?? []).map((d) => (
                      <RuneBadge key={d} domain={d} />
                    ))}
                  </div>
                  <p className="font-mono text-[11px] text-zinc-300">
                    {v.mainCount}/40 Main · {v.runeCount}/12 Runes ·{" "}
                    {v.battlefieldCount}/3 BF
                  </p>
                </div>
              </button>

              <div className="mt-auto flex border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => onOpenDeck(deck.id)}
                  className="font-mono flex-1 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-900"
                >
                  Open Deck
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${deck.name}`}
                  onClick={() => onDeleteDeck(deck.id)}
                  className="border-l border-zinc-800 px-4 py-2.5 text-zinc-500 transition hover:bg-zinc-900 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
