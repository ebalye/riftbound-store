import { useEffect, useMemo, useState } from "react";
import type { CatalogCard } from "@/types/catalog";
import type { DeckMatchLog, DeckMatchup, DeckState, DeckValidationResult } from "@/types/deck";
import type { StoreListing } from "@/types/store";
import { computeDeckAnalytics } from "@/lib/deckbuilder/analytics";
import { ensureInitialVersion } from "@/lib/deckbuilder/versions";
import { DeckHeroBanner } from "@/components/deckbuilder/DeckHeroBanner";
import {
  DeckStickyToolbar,
  type DeckSectionId,
} from "@/components/deckbuilder/DeckStickyToolbar";
import { DeckListSection } from "@/components/deckbuilder/DeckListSection";
import { DeckAnalyticsSidebar } from "@/components/deckbuilder/DeckAnalyticsSidebar";
import { DeckGuideSection } from "@/components/deckbuilder/DeckGuideSection";
import { DeckMatchupsSection } from "@/components/deckbuilder/DeckMatchupsSection";
import { DeckMatchesSection } from "@/components/deckbuilder/DeckMatchesSection";
import { DeckVersionsSection } from "@/components/deckbuilder/DeckVersionsSection";
import { DeckExportModal } from "@/components/deckbuilder/DeckExportModal";
import { KarutaCardModal } from "@/components/storefront/KarutaCardModal";

interface DeckDetailViewProps {
  deck: DeckState;
  validation: DeckValidationResult;
  listings: StoreListing[];
  isOwner: boolean;
  authorLabel?: string;
  notice?: string | null;
  onEdit?: () => void;
  onClone?: () => void;
  onPlayHands: () => void;
  onShare: () => void;
  onBuyMissing: () => void;
  onCycleVisibility?: () => void;
  onSaveGuide?: (guide: string) => void;
  onUpdateMatchups?: (matchups: DeckMatchup[]) => void;
  onUpdateMatches?: (matches: DeckMatchLog[]) => void;
}

export function DeckDetailView({
  deck,
  validation,
  listings,
  isOwner,
  authorLabel,
  notice,
  onEdit,
  onClone,
  onPlayHands,
  onShare,
  onBuyMissing,
  onCycleVisibility,
  onSaveGuide,
  onUpdateMatchups,
  onUpdateMatches,
}: DeckDetailViewProps) {
  const [activeSection, setActiveSection] = useState<DeckSectionId>("deck");
  const [exportOpen, setExportOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CatalogCard | null>(null);

  const analytics = useMemo(
    () => computeDeckAnalytics(deck, listings),
    [deck, listings],
  );

  const versions = useMemo(
    () => ensureInitialVersion(deck).versions ?? [],
    [deck],
  );

  const totalCardCount =
    (deck.legend ? 1 : 0) +
    validation.mainCount +
    validation.runeCount +
    validation.battlefieldCount +
    validation.sideCount;

  const selectedListing = useMemo(() => {
    if (!selectedCard) return undefined;
    return listings
      .filter((l) => l.card_slug === selectedCard.slug && l.is_active && l.stock_quantity > 0)
      .sort((a, b) => Number(a.price_php) - Number(b.price_php))[0];
  }, [selectedCard, listings]);

  const scrollToSection = (id: DeckSectionId) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const ids: DeckSectionId[] = ["deck", "guide", "matchups", "matches", "versions"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as DeckSectionId);
        }
      },
      { rootMargin: "-160px 0px -55% 0px", threshold: 0.01 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-6">
      <DeckHeroBanner
        deck={deck}
        validation={validation}
        estimatedValuePhp={analytics.estimatedValuePhp}
        authorLabel={authorLabel}
        isOwner={isOwner}
        onCycleVisibility={onCycleVisibility}
      />

      <DeckStickyToolbar
        activeSection={activeSection}
        totalCardCount={totalCardCount}
        hasGuide={Boolean(deck.guide?.trim())}
        matchupCount={deck.matchups?.length ?? 0}
        matchCount={deck.matches?.length ?? 0}
        versionCount={versions.length}
        isOwner={isOwner}
        onSelectSection={scrollToSection}
        onEdit={onEdit}
        onClone={onClone}
        onPlayHands={onPlayHands}
        onShare={onShare}
        onOpenExport={() => setExportOpen(true)}
        onBuyMissing={onBuyMissing}
      />

      {notice && (
        <div className="font-mono rounded-xl border border-zinc-700 bg-[#111113] px-4 py-2.5 text-xs text-zinc-200">
          {notice}
        </div>
      )}

      {/* #deck: 2-column main deck + analytics/hands sidebar */}
      <section
        id="deck"
        className="scroll-mt-36 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px]"
      >
        <DeckListSection deck={deck} onCardClick={setSelectedCard} />
        <DeckAnalyticsSidebar
          deck={deck}
          analytics={analytics}
          onCardClick={setSelectedCard}
        />
      </section>

      <DeckGuideSection
        guide={deck.guide ?? ""}
        isOwner={isOwner}
        onSaveGuide={(next) => onSaveGuide?.(next)}
      />

      <DeckMatchupsSection
        matchups={deck.matchups ?? []}
        isOwner={isOwner}
        onUpdateMatchups={(next) => onUpdateMatchups?.(next)}
      />

      <DeckMatchesSection
        matches={deck.matches ?? []}
        isOwner={isOwner}
        onUpdateMatches={(next) => onUpdateMatches?.(next)}
      />

      <DeckVersionsSection
        versions={versions}
        deckName={deck.name}
        authorLabel={authorLabel}
        onCardClick={setSelectedCard}
      />

      <DeckExportModal
        open={exportOpen}
        deck={deck}
        onClose={() => setExportOpen(false)}
      />

      <KarutaCardModal
        card={selectedCard}
        listing={selectedListing}
        onClose={() => setSelectedCard(null)}
      />
    </div>
  );
}
