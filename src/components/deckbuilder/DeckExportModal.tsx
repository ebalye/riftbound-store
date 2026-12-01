import { useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import type { DeckState } from "@/types/deck";
import { formatDeckAsText } from "@/lib/deckbuilder/export-deck";

interface DeckExportModalProps {
  open: boolean;
  deck: DeckState;
  onClose: () => void;
}

export function DeckExportModal({ open, deck, onClose }: DeckExportModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const text = formatDeckAsText(deck);

  const handleCopy = () => {
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${deck.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "deck"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg space-y-4 rounded-2xl border border-zinc-800 bg-[#111113] p-5 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Export Decklist</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <pre className="font-mono max-h-80 overflow-y-auto rounded-xl border border-zinc-800 bg-[#09090B] p-4 text-xs leading-relaxed text-zinc-200">
          {text || "Deck is empty."}
        </pre>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#09090B] px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-white"
          >
            <Download className="h-3.5 w-3.5" />
            Download .txt
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy Text"}
          </button>
        </div>
      </div>
    </div>
  );
}
