import {
  ChevronDown,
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
  onToggleCompact: () => void;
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
  onToggleCompact,
  onNameChange,
  onOpenOverlay,
  onCopy,
  onShare,
  onClear,
  onAdjustRune,
}: DeckCompactHeaderProps) {
  const iconBtn =
    "rounded-lg border border-[#262B40] bg-[#0B0D14] p-1.5 text-slate-200 transition hover:border-[#00E5FF]";
  const domains = deck.legend?.domains ?? [];

  return (
    <div className="space-y-1.5 rounded-xl border border-[#1E2235] bg-[#131624] p-2.5 transition-all">
      <div className="flex flex-wrap items-center gap-1.5">
        <input
          type="text"
          value={deck.name}
          onChange={(e) => onNameChange(e.target.value)}
          className="font-display min-w-36 flex-1 rounded-lg border border-[#262B40] bg-[#0B0D14] px-2.5 py-1 text-sm font-bold text-white focus:border-[#00E5FF] focus:outline-none"
        />
        <button type="button" title={deck.legend ? "Change Legend" : "Pick Legend"} onClick={() => onOpenOverlay("legend")} className={iconBtn}>
          <RefreshCw className="h-3.5 w-3.5 text-[#00E5FF]" />
        </button>
        {deck.legend && (
          <button type="button" title={deck.chosenChampion ? "Change Champion" : "Pick Champion"} onClick={() => onOpenOverlay("champion")} className={iconBtn}>
            <Sparkles className="h-3.5 w-3.5 text-[#F5B841]" />
          </button>
        )}
        <button type="button" title="Import Deck List" onClick={() => onOpenOverlay("import")} className={iconBtn}>
          <ClipboardPaste className="h-3.5 w-3.5 text-[#00E5FF]" />
        </button>
        <button type="button" title="Copy List" onClick={onCopy} className="rounded-lg bg-[#00E5FF] p-1.5 text-[#0B0D14] hover:brightness-110">
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button type="button" title={deck.isPublic ? "Copy Share Link" : "Share Deck"} onClick={onShare} className={iconBtn}>
          <Share2 className="h-3.5 w-3.5 text-[#00E5FF]" />
        </button>
        <button type="button" title="Clear Deck" onClick={onClear} className="rounded-lg border border-[#262B40] bg-[#0B0D14] p-1.5 text-rose-400 hover:border-rose-400">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
        <button type="button" title="Expand Controls" onClick={onToggleCompact} className={iconBtn}>
          <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <div className="flex flex-wrap items-center gap-1.5 text-slate-300">
          <span className="rounded bg-[#0B0D14] px-2 py-0.5">Main {validation.mainCount}/{MAIN_DECK_SIZE}</span>
          <span className="rounded bg-[#0B0D14] px-2 py-0.5">Runes {validation.runeCount}/{RUNE_DECK_SIZE}</span>
          <span className="rounded bg-[#0B0D14] px-2 py-0.5">BF {validation.battlefieldCount}/{BATTLEFIELD_COUNT}</span>
          <span className="rounded bg-[#0B0D14] px-2 py-0.5">Side {validation.sideCount}/{MAX_SIDEBOARD_SIZE}</span>
        </div>
        {domains.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {domains.map((d) => {
              const count = deck.runes[d] ?? 0;
              return (
                <div key={d} className="inline-flex items-center gap-1 rounded bg-[#0B0D14] px-1.5 py-0.5">
                  <span className="text-slate-300">{RUNE_STYLES[d]?.label ?? d}</span>
                  <button type="button" disabled={count <= 0} onClick={() => onAdjustRune(d, -1)} className="text-slate-400 hover:text-white disabled:opacity-30"><Minus className="h-2.5 w-2.5" /></button>
                  <span className="font-bold text-[#00E5FF]">{count}</span>
                  <button type="button" disabled={validation.runeCount >= RUNE_DECK_SIZE} onClick={() => onAdjustRune(d, 1)} className="text-slate-400 hover:text-white disabled:opacity-30"><Plus className="h-2.5 w-2.5" /></button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
