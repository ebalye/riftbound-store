import { useCallback, useEffect, useState, type FormEvent } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import {
  createMeetupLocation,
  deleteMeetupLocation,
  fetchAllMeetupLocationsAdmin,
  updateMeetupLocation,
} from "@/services/meetup-locations";
import type { MeetupLocation } from "@/types/store";
import { formatPhp } from "@/lib/format";

export function MeetupLocationsSection() {
  const [locations, setLocations] = useState<MeetupLocation[]>([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [scheduleNotes, setScheduleNotes] = useState("");
  const [feePhp, setFeePhp] = useState("0");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    void fetchAllMeetupLocationsAdmin()
      .then(setLocations)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load meetups"),
      );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await createMeetupLocation({
        name,
        address,
        scheduleNotes,
        feePhp: Math.max(0, Number(feePhp) || 0),
      });
      setName("");
      setAddress("");
      setScheduleNotes("");
      setFeePhp("0");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add meetup");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (loc: MeetupLocation) => {
    await updateMeetupLocation(loc.id, { is_active: !loc.is_active });
    load();
  };

  const handleDelete = async (id: string) => {
    await deleteMeetupLocation(id);
    load();
  };

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-800 bg-[#111113] p-5">
      <div className="flex items-center gap-2.5">
        <MapPin className="h-4 w-4 text-zinc-400" />
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Local Meetup Places
          </h2>
          <p className="text-xs text-zinc-400">
            Configure pickup spots shown to buyers when they select Local Meetup at checkout.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleAdd} className="grid gap-2.5 sm:grid-cols-4">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Place name (e.g. SM Megamall)"
          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-white focus:outline-none"
        />
        <input
          type="text"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Address / landmark"
          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-white focus:outline-none"
        />
        <input
          type="text"
          value={scheduleNotes}
          onChange={(e) => setScheduleNotes(e.target.value)}
          placeholder="Schedule (e.g. Sat 1–6 PM)"
          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-white focus:outline-none"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            value={feePhp}
            onChange={(e) => setFeePhp(e.target.value)}
            placeholder="Fee ₱"
            className="w-20 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white focus:border-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Place
          </button>
        </div>
      </form>

      {locations.length === 0 ? (
        <p className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-center text-xs text-zinc-500">
          No local meetup places configured yet.
        </p>
      ) : (
        <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-950">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-white">{loc.name}</p>
                <p className="text-xs text-zinc-400">
                  {loc.address}
                  {loc.schedule_notes ? ` · ${loc.schedule_notes}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs text-zinc-300">
                  {Number(loc.fee_php) > 0 ? formatPhp(Number(loc.fee_php)) : "Free"}
                </span>
                <button
                  type="button"
                  onClick={() => void toggleActive(loc)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    loc.is_active
                      ? "bg-white text-black"
                      : "bg-zinc-800 text-zinc-400"
                  }`}
                >
                  {loc.is_active ? "Active" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(loc.id)}
                  aria-label={`Delete ${loc.name}`}
                  className="cursor-pointer rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
