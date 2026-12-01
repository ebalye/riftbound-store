import {
  CheckCircle2,
  ChevronUp,
  ClipboardPaste,
  Copy,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { RuneDomain } from "@/types/catalog";
import type { DeckState, DeckValidationResult } from "@/types/deck";
import {
  BATTLEFIELD_COUNT,
  MAIN_DECK_SIZE,
  MAX_SIDEBOARD_SIZE,
  RUNE_DECK_SIZE,
} from "@/lib/deckbuilder/rules";
import { DeckCompactHeader } from "@/components/deckbuilder/DeckCompactHeader";
import type { DeckOverlayMode } from "@/components/deckbuilder/DeckOverlayModal";

interface DeckHeaderControlsProps {
  deck: DeckState;
  validation: DeckValidationResult;
  compact: boolean;
  onToggleCompact: () => void;
  onNameChange: (name: string) => void;
  onOpenOverlay: (mode: Exclude<DeckOverlayMode, null>) => void;
  onTogglePublic: () => void;
  onClear: () => void;
  onAdjustRune: (domain: RuneDomain, delta: number) => void;
  notice: string | null;
  onNotice: (msg: string) => void;
}

export function DeckHeaderControls(props: DeckHeaderControlsProps) {
  const { deck, validation, compact, onToggleCompact, onNameChange, onOpenOverlay, onTogglePublic, onClear, onAdjustRune, notice, onNotice } = props;

  const copyDecklist = () => {
    const lines = [
      `# ${deck.name}`,
      `Legend: ${deck.legend?.name ?? "None"}`,
      `Champion: ${deck.chosenChampion?.name ?? "None"}`,
      `Runes: ${Object.entries(deck.runes).map(([d, n]) => `${n}x ${d}`).join(", ")}`,
      `Battlefields: ${deck.battlefields.map((b) => b.name).join(", ")}`,
      `Mainboard:`,
      ...deck.mainboard.map((e) => `${e.quantity}x ${e.card.name}`),
      `Sideboard:`,
      ...deck.sideboard.map((e) => `${e.quantity}x ${e.card.name}`),
    ];
    void navigator.clipboard.writeText(lines.join("\n"));
    onNotice("Deck list copied to clipboard!");
  };

  const shareDeck = () => {
    if (!deck.isPublic) onTogglePublic();
    const shareUrl = `${window.location.origin}/decks/${deck.id}`;
    void navigator.clipboard.writeText(shareUrl);
    onNotice(`Share link copied: ${shareUrl}`);
  };

  if (compact) {
    return (
      <DeckCompactHeader
        deck={deck}
        validation={validation}
        onToggleCompact={onToggleCompact}
        onNameChange={onNameChange}
        onOpenOverlay={onOpenOverlay}
        onCopy={copyDecklist}
        onShare={shareDeck}
        onClear={onClear}
        onAdjustRune={onAdjustRune}
      />
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#1E2235] bg-[#131624] p-4 transition-all">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={deck.name}
          onChange={(e) => onNameChange(e.target.value)}
          className="font-display min-w-44 flex-1 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-base font-bold text-white focus:border-[#00E5FF] focus:outline-none"
        />
        <button type="button" onClick={() => onOpenOverlay("legend")} className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-slate-200 hover:border-[#00E5FF]">
          <RefreshCw className="h-3.5 w-3.5 text-[#00E5FF]" />
          {deck.legend ? "Change Legend" : "Pick Legend"}
        </button>
        {deck.legend && (
          <button type="button" onClick={() => onOpenOverlay("champion")} className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-slate-200 hover:border-[#F5B841]">
            <Sparkles className="h-3.5 w-3.5 text-[#F5B841]" />
            {deck.chosenChampion ? "Change Champion" : "Pick Champion"}
          </button>
        )}
        <button type="button" onClick={() => onOpenOverlay("import")} className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-slate-200 hover:border-[#00E5FF]">
          <ClipboardPaste className="h-3.5 w-3.5 text-[#00E5FF]" />
          Import
        </button>
        <button type="button" onClick={copyDecklist} className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-[#00E5FF] px-3 py-2 text-xs font-bold text-[#0B0D14] hover:brightness-110">
          <Copy className="h-3.5 w-3.5" />
          Copy List
        </button>
        <button type="button" onClick={shareDeck} className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-slate-200 hover:border-[#00E5FF]">
          <Share2 className="h-3.5 w-3.5 text-[#00E5FF]" />
          {deck.isPublic ? "Copy Share" : "Share"}
        </button>
        <button type="button" onClick={onClear} className="font-mono inline-flex items-center gap-1 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-rose-400 hover:border-rose-400">
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
        <button type="button" title="Minimize Controls" onClick={onToggleCompact} className="rounded-lg border border-[#262B40] bg-[#0B0D14] p-2 text-slate-300 hover:border-[#00E5FF]">
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <div className="flex flex-wrap gap-2">
          <span className="rounded bg-[#0B0D14] px-2.5 py-1">Main: <strong>{validation.mainCount}/{MAIN_DECK_SIZE}</strong></span>
          <span className="rounded bg-[#0B0D14] px-2.5 py-1">Runes: <strong>{validation.runeCount}/{RUNE_DECK_SIZE}</strong></span>
          <span className="rounded bg-[#0B0D14] px-2.5 py-1">Battlefields: <strong>{validation.battlefieldCount}/{BATTLEFIELD_COUNT}</strong></span>
          <span className="rounded bg-[#0B0D14] px-2.5 py-1">Sideboard: <strong>{validation.sideCount}/{MAX_SIDEBOARD_SIZE}</strong></span>
        </div>
        {validation.valid ? (
          <span className="inline-flex items-center gap-1 text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" /> Legal Deck</span>
        ) : (
          <span className="text-[#F5B841]">{validation.errors[0]}</span>
        )}
      </div>

      {notice && <p className="font-mono text-[11px] text-[#00E5FF]">{notice}</p>}
    </div>
  );
}
