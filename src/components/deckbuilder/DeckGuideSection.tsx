import { useState } from "react";
import { BookOpen, Check, Pencil, X } from "lucide-react";

interface DeckGuideSectionProps {
  guide: string;
  isOwner: boolean;
  onSaveGuide: (nextGuide: string) => void;
}

export function DeckGuideSection({
  guide,
  isOwner,
  onSaveGuide,
}: DeckGuideSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(guide);

  const startEdit = () => {
    setDraft(guide);
    setEditing(true);
  };

  const handleSave = () => {
    onSaveGuide(draft.trim());
    setEditing(false);
  };

  return (
    <section id="guide" className="scroll-mt-36 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div>
          <h2 className="font-display text-lg font-bold tracking-wider text-white uppercase">
            Guide
          </h2>
          <div className="mt-1 h-0.5 w-8 bg-white" />
        </div>

        {isOwner && !editing && (
          <button
            type="button"
            onClick={startEdit}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            {guide ? "Edit Guide" : "Write Guide"}
          </button>
        )}
      </div>

      {editing ? (
        <div className="space-y-3 rounded-2xl border border-zinc-800 bg-[#111113] p-5">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={8}
            placeholder="Write your mulligan priorities, early-game plan, key synergies, and sideboard notes..."
            className="w-full rounded-xl border border-zinc-800 bg-[#09090B] p-4 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-white focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:border-zinc-500"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200"
            >
              <Check className="h-3.5 w-3.5" />
              Save Guide
            </button>
          </div>
        </div>
      ) : guide ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#111113] p-6">
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
            {guide}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#111113] px-6 py-10 text-center">
          <BookOpen className="mb-2.5 h-6 w-6 text-zinc-500" />
          <p className="text-sm font-medium text-zinc-300">No deck guide written yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            {isOwner
              ? "Document your mulligans, win conditions, and sideboard plan."
              : "The deck creator has not added a guide yet."}
          </p>
          {isOwner && (
            <button
              type="button"
              onClick={startEdit}
              className="font-mono mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200"
            >
              <Pencil className="h-3.5 w-3.5" />
              Write Guide
            </button>
          )}
        </div>
      )}
    </section>
  );
}
