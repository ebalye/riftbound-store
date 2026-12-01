import type { CatalogCard } from "@/types/catalog";
import { CardRulesText } from "@/components/cards/CardRulesText";

export function DeckCardHoverOverlay({ card }: { card: CatalogCard }) {
  const text = card.description || card.effectText;

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0B0D14] via-[#0B0D14]/90 to-[#0B0D14]/40 p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
      <p className="font-display text-xs font-bold text-white">{card.name}</p>
      {(card.energy !== null || card.might !== null) && (
        <p className="font-mono mt-0.5 text-[10px] text-[#00E5FF]">
          {card.energy !== null ? `Energy ${card.energy}` : ""}
          {card.energy !== null && card.might !== null ? " · " : ""}
          {card.might !== null ? `Might ${card.might}` : ""}
        </p>
      )}
      {text && (
        <div className="mt-1.5 max-h-28 overflow-hidden">
          <CardRulesText text={text} className="text-[11px] leading-snug" />
        </div>
      )}
    </div>
  );
}
