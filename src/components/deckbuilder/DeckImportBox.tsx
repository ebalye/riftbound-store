import { useState } from "react";
import { ClipboardPaste, X } from "lucide-react";

interface DeckImportBoxProps {
  onImport: (text: string) => void;
  onClose: () => void;
}

export function DeckImportBox({ onImport, onClose }: DeckImportBoxProps) {
  const [text, setText] = useState("");

  const handleImport = () => {
    if (!text.trim()) return;
    onImport(text);
    setText("");
  };

  return (
    <div className="space-y-2.5 border-t border-[#1E2235] pt-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-semibold text-[#00E5FF] uppercase">
          Paste Deck List
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-[#1E2235] hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"Legend:\n1 Jinx, Loose Cannon\n\nChampion:\n1 Ekko, Revolutionary\n\nMainDeck:\n3 Brazen Buccaneer..."}
        className="font-mono w-full rounded-lg border border-[#262B40] bg-[#0B0D14] p-3 text-xs text-white placeholder-slate-500 focus:border-[#00E5FF] focus:outline-none"
      />
      <div className="flex justify-end">
        <button
          type="button"
          disabled={!text.trim()}
          onClick={handleImport}
          className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-[#00E5FF] px-4 py-2 text-xs font-bold text-[#0B0D14] hover:brightness-110 disabled:opacity-50"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          Import Cards
        </button>
      </div>
    </div>
  );
}
