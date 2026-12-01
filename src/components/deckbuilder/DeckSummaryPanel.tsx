import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";
import { MAIN_DECK_SIZE } from "@/lib/deckbuilder/rules";
import type { DeckBrowserTab } from "@/components/deckbuilder/DeckCardBrowser";
import { DeckSummaryCardGrid } from "@/components/deckbuilder/DeckSummaryCardGrid";
import { DeckSummaryPinnedFooter } from "@/components/deckbuilder/DeckSummaryPinnedFooter";
import { CardImage } from "@/components/ui/CardImage";

interface DeckSummaryPanelProps {
  deck: DeckState;
  onAdd: (zone: "mainboard" | "sideboard", card: CatalogCard) => void;
  onRemove: (zone: "mainboard" | "sideboard", slug: string) => void;
  onToggleBattlefield: (card: CatalogCard) => void;
  onSelectTab?: (tab: DeckBrowserTab) => void;
}

export function DeckSummaryPanel({
  deck,
  onAdd,
  onRemove,
  onToggleBattlefield,
  onSelectTab,
}: DeckSummaryPanelProps) {
  const mainboardCount = deck.mainboard.reduce((s, e) => s + e.quantity, 0);

  return (
    <aside className="flex h-[620px] flex-col gap-2.5 overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] p-3.5 [@media(min-width:1024px)_and_(min-height:740px)]:h-full">
      <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-zinc-800 pb-2.5">
        <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#09090B] p-1.5">
          <div className="aspect-[5/7] w-10 shrink-0 overflow-hidden rounded border border-zinc-800 bg-[#111113]">
            <CardImage
              src={deck.legend?.imageUrl}
              alt={deck.legend?.name ?? "Legend"}
              variant="120w"
              priority
            />
          </div>
          <div className="min-w-0">
            <span className="font-mono block text-[9px] text-zinc-400 uppercase">
              Legend
            </span>
            <p className="line-clamp-2 text-[11px] font-semibold text-white">
              {deck.legend?.name ?? "None selected"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#09090B] p-1.5">
          <div className="aspect-[5/7] w-10 shrink-0 overflow-hidden rounded border border-zinc-800 bg-[#111113]">
            <CardImage
              src={deck.chosenChampion?.imageUrl}
              alt={deck.chosenChampion?.name ?? "Champion"}
              variant="120w"
              priority
            />
          </div>
          <div className="min-w-0">
            <span className="font-mono block text-[9px] text-zinc-400 uppercase">
              Champion
            </span>
            <p className="line-clamp-2 text-[11px] font-semibold text-white">
              {deck.chosenChampion?.name ?? "None selected"}
            </p>
          </div>
        </div>
      </div>

      <DeckSummaryCardGrid
        title="Mainboard"
        totalCount={mainboardCount}
        targetCount={MAIN_DECK_SIZE - 1}
        entries={deck.mainboard}
        onAdd={(c) => onAdd("mainboard", c)}
        onRemove={(slug) => onRemove("mainboard", slug)}
      />

      <DeckSummaryPinnedFooter
        sideboard={deck.sideboard}
        battlefields={deck.battlefields}
        onAddSideboard={(c) => onAdd("sideboard", c)}
        onRemoveSideboard={(slug) => onRemove("sideboard", slug)}
        onToggleBattlefield={onToggleBattlefield}
        onSelectTab={onSelectTab}
      />
    </aside>
  );
}
