import type { RuneDomain } from "@/types/catalog";
import type { DeckState, DeckValidationResult } from "@/types/deck";
import { DeckCompactHeader } from "@/components/deckbuilder/DeckCompactHeader";
import type { DeckOverlayMode } from "@/components/deckbuilder/DeckOverlayModal";

interface DeckHeaderControlsProps {
  deck: DeckState;
  validation: DeckValidationResult;
  onNameChange: (name: string) => void;
  onOpenOverlay: (mode: Exclude<DeckOverlayMode, null>) => void;
  onTogglePublic: () => void;
  onClear: () => void;
  onAdjustRune: (domain: RuneDomain, delta: number) => void;
  notice: string | null;
  onNotice: (msg: string) => void;
}

export function DeckHeaderControls({
  deck,
  validation,
  onNameChange,
  onOpenOverlay,
  onTogglePublic,
  onClear,
  onAdjustRune,
  notice,
  onNotice,
}: DeckHeaderControlsProps) {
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

  return (
    <DeckCompactHeader
      deck={deck}
      validation={validation}
      notice={notice}
      onNameChange={onNameChange}
      onOpenOverlay={onOpenOverlay}
      onCopy={copyDecklist}
      onShare={shareDeck}
      onClear={onClear}
      onAdjustRune={onAdjustRune}
    />
  );
}
