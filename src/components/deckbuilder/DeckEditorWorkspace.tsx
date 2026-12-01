import type { RefObject, WheelEvent } from "react";
import type { CatalogCard, RuneDomain } from "@/types/catalog";
import type { DeckState, DeckValidationResult } from "@/types/deck";
import { DeckHeaderControls } from "@/components/deckbuilder/DeckHeaderControls";
import { DeckAnalyticsBar } from "@/components/deckbuilder/DeckAnalyticsBar";
import { RuneDeckControls } from "@/components/deckbuilder/RuneDeckControls";
import {
  DeckCardBrowser,
  type DeckBrowserTab,
} from "@/components/deckbuilder/DeckCardBrowser";
import { DeckSummaryPanel } from "@/components/deckbuilder/DeckSummaryPanel";
import type { DeckOverlayMode } from "@/components/deckbuilder/DeckOverlayModal";

interface DeckEditorWorkspaceProps {
  allCards: CatalogCard[];
  deck: DeckState;
  validation: DeckValidationResult;
  compact: boolean;
  tab: DeckBrowserTab;
  scrollerRef: RefObject<HTMLDivElement | null>;
  headerNotice: string | null;
  buyNotice: string | null;
  onLeftWheel: (e: WheelEvent<HTMLDivElement>) => void;
  onPickerScroll: () => void;
  onToggleCompact: () => void;
  onExpand: () => void;
  onTabChange: (t: DeckBrowserTab) => void;
  onNameChange: (n: string) => void;
  onOpenOverlay: (m: Exclude<DeckOverlayMode, null>) => void;
  onTogglePublic: () => void;
  onClear: () => void;
  onAdjustRune: (d: RuneDomain, delta: number) => void;
  onNotice: (msg: string) => void;
  onTestHand: () => void;
  onBuyMissing: () => void;
  onAddToZone: (z: "mainboard" | "sideboard", c: CatalogCard) => void;
  onRemoveFromZone: (z: "mainboard" | "sideboard", slug: string) => void;
  onToggleBattlefield: (c: CatalogCard) => void;
}

export function DeckEditorWorkspace(props: DeckEditorWorkspaceProps) {
  const { deck, validation, compact } = props;
  return (
    <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[1fr_390px]">
      <div onWheel={props.onLeftWheel} className="flex min-h-0 flex-col gap-3">
        <div className="shrink-0 space-y-3">
          <DeckHeaderControls
            deck={deck}
            validation={validation}
            compact={compact}
            onToggleCompact={props.onToggleCompact}
            onNameChange={props.onNameChange}
            onOpenOverlay={props.onOpenOverlay}
            onTogglePublic={props.onTogglePublic}
            onClear={props.onClear}
            onAdjustRune={props.onAdjustRune}
            notice={props.headerNotice}
            onNotice={props.onNotice}
          />
          <DeckAnalyticsBar
            deck={deck}
            compact={compact}
            onExpand={props.onExpand}
            onTestHand={props.onTestHand}
            onBuyMissing={props.onBuyMissing}
            buyNotice={props.buyNotice}
          />
          {!compact && (
            <RuneDeckControls
              domains={deck.legend?.domains ?? []}
              runes={deck.runes}
              runeCount={validation.runeCount}
              onAdjust={props.onAdjustRune}
            />
          )}
        </div>
        <DeckCardBrowser
          allCards={props.allCards}
          deck={deck}
          tab={props.tab}
          compact={compact}
          scrollerRef={props.scrollerRef}
          onScrollerScroll={props.onPickerScroll}
          onTabChange={props.onTabChange}
          onAddToZone={props.onAddToZone}
          onToggleBattlefield={props.onToggleBattlefield}
        />
      </div>
      <div className="min-h-0 lg:h-full">
        <DeckSummaryPanel
          deck={deck}
          onAdd={props.onAddToZone}
          onRemove={props.onRemoveFromZone}
          onToggleBattlefield={props.onToggleBattlefield}
        />
      </div>
    </div>
  );
}
