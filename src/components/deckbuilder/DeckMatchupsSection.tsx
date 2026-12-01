import { useState } from "react";
import { Plus, Swords, Trash2 } from "lucide-react";
import type { DeckMatchup } from "@/types/deck";

interface DeckMatchupsSectionProps {
  matchups: DeckMatchup[];
  isOwner: boolean;
  onUpdateMatchups: (next: DeckMatchup[]) => void;
}

const VERDICT_STYLE: Record<DeckMatchup["verdict"], string> = {
  favored: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  even: "border-zinc-700 bg-zinc-800/80 text-zinc-300",
  unfavored: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

export function DeckMatchupsSection({
  matchups,
  isOwner,
  onUpdateMatchups,
}: DeckMatchupsSectionProps) {
  const [adding, setAdding] = useState(false);
  const [opponent, setOpponent] = useState("");
  const [verdict, setVerdict] = useState<DeckMatchup["verdict"]>("even");
  const [notes, setNotes] = useState("");

  const handleAdd = () => {
    if (!opponent.trim()) return;
    const item: DeckMatchup = {
      id: crypto.randomUUID(),
      opponent: opponent.trim(),
      verdict,
      notes: notes.trim(),
    };
    onUpdateMatchups([item, ...matchups]);
    setOpponent("");
    setNotes("");
    setVerdict("even");
    setAdding(false);
  };

  return (
    <section id="matchups" className="scroll-mt-36 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div>
          <h2 className="font-display text-lg font-bold tracking-wider text-white uppercase">
            Matchups
          </h2>
          <div className="mt-1 h-0.5 w-8 bg-white" />
        </div>

        {isOwner && !adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Matchup
          </button>
        )}
      </div>

      {adding && (
        <div className="space-y-3 rounded-2xl border border-zinc-800 bg-[#111113] p-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
            <input
              type="text"
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              placeholder="Opponent Legend / Archetype (e.g. Kai'Sa Midrange)"
              className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-white focus:outline-none"
            />
            <select
              value={verdict}
              onChange={(e) => setVerdict(e.target.value as DeckMatchup["verdict"])}
              className="font-mono rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            >
              <option value="favored">Favored</option>
              <option value="even">Even</option>
              <option value="unfavored">Unfavored</option>
            </select>
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Key cards to keep, sideboard in/out notes..."
            className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-white focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="font-mono rounded-lg border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="font-mono rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-black hover:bg-zinc-200"
            >
              Save Matchup
            </button>
          </div>
        </div>
      )}

      {matchups.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#111113] px-6 py-10 text-center">
          <Swords className="mb-2.5 h-6 w-6 text-zinc-500" />
          <p className="text-sm font-medium text-zinc-300">No matchups recorded</p>
          <p className="mt-1 text-xs text-zinc-500">
            Track favored/unfavored archetypes and sideboard plans here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {matchups.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-zinc-800 bg-[#111113] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-sm font-bold text-white">
                      {m.opponent}
                    </h3>
                    <span
                      className={`font-mono rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${VERDICT_STYLE[m.verdict]}`}
                    >
                      {m.verdict}
                    </span>
                  </div>
                  {m.notes && (
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-400">
                      {m.notes}
                    </p>
                  )}
                </div>
                {isOwner && (
                  <button
                    type="button"
                    aria-label="Delete matchup"
                    onClick={() =>
                      onUpdateMatchups(matchups.filter((item) => item.id !== m.id))
                    }
                    className="rounded p-1 text-zinc-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
