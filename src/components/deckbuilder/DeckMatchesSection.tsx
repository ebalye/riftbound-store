import { useState } from "react";
import { Plus, Trash2, Trophy } from "lucide-react";
import type { DeckMatchLog } from "@/types/deck";

interface DeckMatchesSectionProps {
  matches: DeckMatchLog[];
  isOwner: boolean;
  onUpdateMatches: (next: DeckMatchLog[]) => void;
}

const RESULT_STYLE: Record<DeckMatchLog["result"], string> = {
  win: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  loss: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  draw: "border-zinc-700 bg-zinc-800 text-zinc-300",
};

export function DeckMatchesSection({
  matches,
  isOwner,
  onUpdateMatches,
}: DeckMatchesSectionProps) {
  const [adding, setAdding] = useState(false);
  const [opponent, setOpponent] = useState("");
  const [result, setResult] = useState<DeckMatchLog["result"]>("win");
  const [score, setScore] = useState("2-0");
  const [notes, setNotes] = useState("");

  const wins = matches.filter((m) => m.result === "win").length;
  const losses = matches.filter((m) => m.result === "loss").length;
  const winrate = matches.length > 0 ? Math.round((wins / matches.length) * 100) : 0;

  const handleAdd = () => {
    if (!opponent.trim()) return;
    const item: DeckMatchLog = {
      id: crypto.randomUUID(),
      opponent: opponent.trim(),
      result,
      score: score.trim() || undefined,
      date: new Date().toISOString().slice(0, 10),
      notes: notes.trim() || undefined,
    };
    onUpdateMatches([item, ...matches]);
    setOpponent("");
    setNotes("");
    setAdding(false);
  };

  return (
    <section id="matches" className="scroll-mt-36 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-display text-lg font-bold tracking-wider text-white uppercase">
              Matches
            </h2>
            {matches.length > 0 && (
              <span className="font-mono rounded-md border border-zinc-800 bg-[#111113] px-2.5 py-0.5 text-xs text-zinc-300">
                {wins}W - {losses}L ({winrate}%)
              </span>
            )}
          </div>
          <div className="mt-1 h-0.5 w-8 bg-white" />
        </div>

        {isOwner && !adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Log Match
          </button>
        )}
      </div>

      {adding && (
        <div className="space-y-3 rounded-2xl border border-zinc-800 bg-[#111113] p-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_140px_120px]">
            <input
              type="text"
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              placeholder="Opponent deck / player"
              className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-white focus:outline-none"
            />
            <select
              value={result}
              onChange={(e) => setResult(e.target.value as DeckMatchLog["result"])}
              className="font-mono rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
            >
              <option value="win">Win</option>
              <option value="loss">Loss</option>
              <option value="draw">Draw</option>
            </select>
            <input
              type="text"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="2-1"
              className="font-mono rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-white focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes..."
            className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-white focus:outline-none"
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
              Save Match
            </button>
          </div>
        </div>
      )}

      {matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#111113] px-6 py-10 text-center">
          <Trophy className="mb-2.5 h-6 w-6 text-zinc-500" />
          <p className="text-sm font-medium text-zinc-300">No matches logged yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            Log tournament or practice games to track this deck&apos;s winrate.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-800 overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
          {matches.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`font-mono rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${RESULT_STYLE[m.result]}`}
                >
                  {m.result}
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">
                    vs {m.opponent}{" "}
                    {m.score && (
                      <span className="font-mono text-zinc-400">({m.score})</span>
                    )}
                  </p>
                  {m.notes && <p className="text-[11px] text-zinc-400">{m.notes}</p>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-zinc-500">{m.date}</span>
                {isOwner && (
                  <button
                    type="button"
                    aria-label="Delete match"
                    onClick={() =>
                      onUpdateMatches(matches.filter((item) => item.id !== m.id))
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
