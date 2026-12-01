import {
  ClipboardPaste,
  Copy,
  Minus,
  Plus,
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
import { RUNE_STYLES } from "@/lib/catalog/rune-styles";
import type { DeckOverlayMode } from "@/components/deckbuilder/DeckOverlayModal";

interface DeckCompactHeaderProps {
  deck: DeckState;
  validation: DeckValidationResult;
  notice: string | null;
  onNameChange: (name: string) => void;
  onOpenOverlay: (mode: Exclude<DeckOverlayMode, null>) => void;
  onCopy: () => void;
  onShare: () => void;
  onClear: () => void;
  onAdjustRune: (domain: RuneDomain, delta: number) => void;
}

export function DeckCompactHeader({
  deck,
  validation,
  notice,
  onNameChange,
  onOpenOverlay,
  onCopy,
  onShare,
  onClear,
  onAdjustRune,
}: DeckCompactHeaderProps) {
  const actionBtn =
    "font-mono inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-white";
  const domains = deck.legend?.domains ?? [];

  return (
    <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#111113] p-3">
      <input
        type="text"
        value={deck.name}
        onChange={(e) => onNameChange(e.target.value)}
        className="font-display w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 text-sm font-bold text-white focus:border-white focus:outline-none"
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => onOpenOverlay("legend")} className={actionBtn}>
          <RefreshCw className="h-3 w-3 text-white" />
          {deck.legend ? "Change Legend" : "Pick Legend"}
        </button>
        {deck.legend && (
          <button type="button" onClick={() => onOpenOverlay("champion")} className={actionBtn}>
            <Sparkles className="h-3 w-3 text-zinc-300" />
            {deck.chosenChampion ? "Change Champion" : "Pick Champion"}
          </button>
        )}
        <button type="button" onClick={() => onOpenOverlay("import")} className={actionBtn}>
          <ClipboardPaste className="h-3 w-3 text-white" />
          Import
        </button>
        <button type="button" onClick={onCopy} className="font-mono inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-black hover:bg-zinc-200">
          <Copy className="h-3 w-3" />
          Copy List
        </button>
        <button type="button" onClick={onShare} className={actionBtn}>
          <Share2 className="h-3 w-3 text-white" />
          {deck.isPublic ? "Copy Link" : "Share"}
        </button>
        <button type="button" onClick={onClear} className="font-mono inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-zinc-400 hover:border-white hover:text-white">
          <Trash2 className="h-3 w-3" />
          Clear
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <div className="flex flex-wrap items-center gap-1.5 text-zinc-300">
          <span className="rounded bg-[#09090B] px-2 py-0.5">Main {validation.mainCount}/{MAIN_DECK_SIZE}</span>
          <span className="rounded bg-[#09090B] px-2 py-0.5">Runes {validation.runeCount}/{RUNE_DECK_SIZE}</span>
          <span className="rounded bg-[#09090B] px-2 py-0.5">BF {validation.battlefieldCount}/{BATTLEFIELD_COUNT}</span>
          <span className="rounded bg-[#09090B] px-2 py-0.5">Side {validation.sideCount}/{MAX_SIDEBOARD_SIZE}</span>
        </div>
        {domains.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {domains.map((d) => {
              const count = deck.runes[d] ?? 0;
              return (
                <div key={d} className="inline-flex items-center gap-1 rounded bg-[#09090B] px-1.5 py-0.5">
                  <span className="text-zinc-300">{RUNE_STYLES[d]?.label ?? d}</span>
                  <button type="button" disabled={count <= 0} onClick={() => onAdjustRune(d, -1)} className="text-zinc-400 hover:text-white disabled:opacity-30"><Minus className="h-2.5 w-2.5" /></button>
                  <span className="font-bold text-white">{count}</span>
                  <button type="button" disabled={validation.runeCount >= RUNE_DECK_SIZE} onClick={() => onAdjustRune(d, 1)} className="text-zinc-400 hover:text-white disabled:opacity-30"><Plus className="h-2.5 w-2.5" /></button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {notice && <p className="font-mono text-[11px] text-white">{notice}</p>}
    </div>
  );
}
