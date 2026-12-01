import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { useAuthUser } from "@/hooks/useAuthUser";
import { listSavedDecks } from "@/services/decks";
import {
  fetchTournamentDecks,
  submitTournamentDeck,
  type TournamentDeck,
} from "@/services/meta";

export function MetaPage() {
  const { user } = useAuthUser();
  const [decks, setDecks] = useState<TournamentDeck[]>([]);
  const [eventName, setEventName] = useState("LGS Weekly Showdown");
  const [placement, setPlacement] = useState("1st Place");
  const [selectedDeckId, setSelectedDeckId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const savedDecks = useMemo(
    () => listSavedDecks().filter((d) => Boolean(d.legend)),
    [],
  );

  const loadMeta = useCallback(() => {
    void fetchTournamentDecks().then(setDecks);
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  const topLegends = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const d of decks) {
      const prev = counts.get(d.legend_slug);
      counts.set(d.legend_slug, {
        name: d.legend_name,
        count: (prev?.count ?? 0) + 1,
      });
    }
    return [...counts.entries()]
      .map(([slug, info]) => ({ slug, ...info }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [decks]);

  const topStaples = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const d of decks) {
      for (const e of d.deck_data?.mainboard ?? []) {
        const prev = counts.get(e.card.slug);
        counts.set(e.card.slug, {
          name: e.card.name,
          count: (prev?.count ?? 0) + e.quantity,
        });
      }
    }
    return [...counts.entries()]
      .map(([slug, info]) => ({ slug, ...info }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [decks]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const picked = savedDecks.find((d) => d.id === selectedDeckId);
    if (!user || !picked || submitting) return;
    setSubmitting(true);
    try {
      await submitTournamentDeck({
        userId: user.id,
        eventName,
        placement,
        deck: picked,
      });
      loadMeta();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Competitive Meta Hub
          </h1>
          <p className="text-sm text-slate-400">
            Top Legends, most played staples, and winning LGS tournament lists.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-4 space-y-3">
            <h2 className="font-mono text-xs font-semibold text-[#00E5FF] uppercase">
              Top Legends ({decks.length} submissions)
            </h2>
            {topLegends.length === 0 ? (
              <p className="text-xs text-slate-400">No tournament results yet.</p>
            ) : (
              topLegends.map((l) => (
                <div key={l.slug} className="flex justify-between text-sm">
                  <span className="font-medium text-white">{l.name}</span>
                  <span className="font-mono text-[#F5B841]">{l.count} lists</span>
                </div>
              ))
            )}
          </div>

          <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-4 space-y-3">
            <h2 className="font-mono text-xs font-semibold text-[#F5B841] uppercase">
              Most Played Staples
            </h2>
            {topStaples.length === 0 ? (
              <p className="text-xs text-slate-400">Submit a decklist to track staples.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {topStaples.map((s) => (
                  <Link
                    key={s.slug}
                    to={`/cards/${s.slug}`}
                    className="flex items-center justify-between rounded bg-[#0B0D14] px-2.5 py-1.5 text-xs hover:border-[#00E5FF] border border-transparent"
                  >
                    <span className="truncate text-slate-200">{s.name}</span>
                    <span className="font-mono text-[#00E5FF]">×{s.count}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {user && savedDecks.length > 0 && (
          <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border border-[#1E2235] bg-[#131624] p-4 sm:grid-cols-4">
            <input
              type="text"
              required
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="Event name"
              className="rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              required
              value={placement}
              onChange={(e) => setPlacement(e.target.value)}
              placeholder="Placement (e.g. 1st)"
              className="rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-white"
            />
            <select
              required
              value={selectedDeckId}
              onChange={(e) => setSelectedDeckId(e.target.value)}
              className="rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-white"
            >
              <option value="">Select your deck...</option>
              {savedDecks.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="font-mono inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#00E5FF] px-4 py-2 text-xs font-bold text-[#0B0D14] disabled:opacity-50"
            >
              <Trophy className="h-3.5 w-3.5" />
              Submit Result
            </button>
          </form>
        )}
      </div>
    </StoreLayout>
  );
}
