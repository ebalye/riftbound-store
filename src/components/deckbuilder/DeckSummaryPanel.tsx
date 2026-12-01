import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";
import { DeckSummaryCardGrid } from "@/components/deckbuilder/DeckSummaryCardGrid";

interface DeckSummaryPanelProps {
  deck: DeckState;
  onAdd: (zone: "mainboard" | "sideboard", card: CatalogCard) => void;
  onRemove: (zone: "mainboard" | "sideboard", slug: string) => void;
  onToggleBattlefield: (card: CatalogCard) => void;
}

export function DeckSummaryPanel({
  deck,
  onAdd,
  onRemove,
  onToggleBattlefield,
}: DeckSummaryPanelProps) {
  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-xl border border-[#1E2235] bg-[#131624] p-4">
      <div className="grid shrink-0 grid-cols-2 gap-2.5 border-b border-[#1E2235] pb-3">
        <div className="space-y-1">
          <span className="font-mono block text-[10px] text-[#00E5FF] uppercase">
            Legend
          </span>
          <div className="aspect-[5/7] overflow-hidden rounded-lg border border-[#262B40] bg-[#0B0D14]">
            {deck.legend?.imageUrl && (
              <img
                src={deck.legend.imageUrl}
                alt={deck.legend.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>
        <div className="space-y-1">
          <span className="font-mono block text-[10px] text-[#F5B841] uppercase">
            Chosen Champion
          </span>
          <div className="aspect-[5/7] overflow-hidden rounded-lg border border-[#262B40] bg-[#0B0D14]">
            {deck.chosenChampion?.imageUrl && (
              <img
                src={deck.chosenChampion.imageUrl}
                alt={deck.chosenChampion.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pt-3 pr-1">
        <DeckSummaryCardGrid
          title="Mainboard"
          entries={deck.mainboard}
          onAdd={(c) => onAdd("mainboard", c)}
          onRemove={(slug) => onRemove("mainboard", slug)}
        />

        <DeckSummaryCardGrid
          title="Sideboard"
          entries={deck.sideboard}
          onAdd={(c) => onAdd("sideboard", c)}
          onRemove={(slug) => onRemove("sideboard", slug)}
        />

        {deck.battlefields.length > 0 && (
          <div className="space-y-2">
            <p className="font-mono text-[11px] text-slate-400 uppercase">
              Battlefields
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {deck.battlefields.map((bf) => (
                <button
                  key={bf.slug}
                  type="button"
                  onClick={() => onToggleBattlefield(bf)}
                  title={`Remove ${bf.name}`}
                  className="aspect-[5/7] overflow-hidden rounded border border-[#262B40] hover:border-rose-400"
                >
                  {bf.imageUrl && (
                    <img
                      src={bf.imageUrl}
                      alt={bf.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
