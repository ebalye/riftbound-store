import {
  BookOpen,
  Code2,
  Copy,
  Download,
  GitBranch,
  Hammer,
  Layers,
  Play,
  Share2,
  ShoppingBag,
  Swords,
  Trophy,
} from "lucide-react";

export type DeckSectionId = "deck" | "guide" | "matchups" | "matches" | "versions";

interface DeckStickyToolbarProps {
  activeSection: DeckSectionId;
  totalCardCount: number;
  hasGuide: boolean;
  matchupCount: number;
  matchCount: number;
  versionCount: number;
  isOwner: boolean;
  onSelectSection: (id: DeckSectionId) => void;
  onEdit?: () => void;
  onClone?: () => void;
  onPlayHands: () => void;
  onShare: () => void;
  onOpenExport: () => void;
  onBuyMissing: () => void;
}

export function DeckStickyToolbar({
  activeSection,
  totalCardCount,
  hasGuide,
  matchupCount,
  matchCount,
  versionCount,
  isOwner,
  onSelectSection,
  onEdit,
  onClone,
  onPlayHands,
  onShare,
  onOpenExport,
  onBuyMissing,
}: DeckStickyToolbarProps) {
  const navItems: Array<{
    id: DeckSectionId;
    label: string;
    icon: typeof Layers;
    badge?: string | number;
  }> = [
    { id: "deck", label: "Deck", icon: Layers, badge: totalCardCount },
    { id: "guide", label: "Guide", icon: BookOpen, badge: hasGuide ? "✓" : undefined },
    { id: "matchups", label: "Matchups", icon: Swords, badge: matchupCount > 0 ? matchupCount : undefined },
    { id: "matches", label: "Matches", icon: Trophy, badge: matchCount > 0 ? matchCount : undefined },
    { id: "versions", label: "Versions", icon: GitBranch, badge: versionCount > 0 ? versionCount : undefined },
  ];

  return (
    <div className="sticky top-20 z-20 -mx-4 border-y border-zinc-800 bg-[#09090B]/95 px-4 backdrop-blur-md sm:-mx-6 sm:px-6">
      <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-2 py-2">
        {/* Left Anchor Tabs */}
        <nav aria-label="Deck sections" className="flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-zinc-900 text-white border border-zinc-700"
                    : "border border-transparent text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="font-mono rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {isOwner && onEdit ? (
            <button
              type="button"
              onClick={onEdit}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-black transition hover:bg-zinc-200 active:scale-[0.98]"
            >
              <Hammer className="h-3.5 w-3.5" />
              Edit
            </button>
          ) : onClone ? (
            <button
              type="button"
              onClick={onClone}
              className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-black transition hover:bg-zinc-200 active:scale-[0.98]"
            >
              <Copy className="h-3.5 w-3.5" />
              Clone
            </button>
          ) : null}

          <button
            type="button"
            onClick={onPlayHands}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
          >
            <Play className="h-3.5 w-3.5" />
            Play
          </button>

          <button
            type="button"
            onClick={onShare}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Code / Export</span>
            <Download className="h-3.5 w-3.5 sm:hidden" />
          </button>

          <button
            type="button"
            onClick={onBuyMissing}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-white"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Buy Missing
          </button>
        </div>
      </div>
    </div>
  );
}
