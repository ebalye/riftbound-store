import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import { CardImage } from "@/components/ui/CardImage";
import { ScrollableCardDescription } from "@/components/deckbuilder/ScrollableCardDescription";

interface DeckCardBrowserTileProps {
  card: CatalogCard;
  isBattlefield: boolean;
  bfSelected: boolean;
  targetZone: "mainboard" | "sideboard";
  sideboardFull: boolean;
  copies: number;
  maxCopies: number;
  priority?: boolean;
  onAction: () => void;
}

export function DeckCardBrowserTile({
  card,
  isBattlefield,
  bfSelected,
  targetZone,
  sideboardFull,
  copies,
  maxCopies,
  priority = false,
  onAction,
}: DeckCardBrowserTileProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const isSideboard = !isBattlefield && targetZone === "sideboard";
  const disabled =
    !isBattlefield && (copies >= maxCopies || (isSideboard && sideboardFull));
  const description = card.description || card.effectText;
  const hasMeta = card.energy !== null || card.might !== null;
  const borderTone =
    isBattlefield && bfSelected
      ? "border-white ring-1 ring-white/60"
      : "border-zinc-800 hover:border-white";
  const actionHint = isBattlefield
    ? bfSelected
      ? `Remove ${card.name}`
      : `Add ${card.name}`
    : `Add ${card.name} to ${isSideboard ? "Sideboard" : "Mainboard"}`;

  useEffect(() => {
    const img = imgRef.current;
    const details = detailsRef.current;
    return () => {
      if (img) gsap.killTweensOf(img);
      if (details) gsap.killTweensOf(details);
    };
  }, []);

  const animateHover = (entering: boolean) => {
    setHovered(entering);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduced ? 0 : entering ? 0.28 : 0.22;
    const ease = entering ? "power2.out" : "power2.inOut";
    if (imgRef.current) {
      gsap.killTweensOf(imgRef.current);
      gsap.to(imgRef.current, { scale: entering ? 1.09 : 1, duration: dur, ease });
    }
    if (detailsRef.current) {
      gsap.killTweensOf(detailsRef.current);
      gsap.to(detailsRef.current, {
        height: entering ? "auto" : 0,
        opacity: entering ? 1 : 0,
        marginTop: entering ? 4 : 0,
        duration: dur,
        ease,
      });
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center">
      <div
        onMouseEnter={() => animateHover(true)}
        onMouseLeave={() => animateHover(false)}
        className={`relative aspect-[5/7] w-[min(100%,calc(max(50cqh-2px,150px)*5/7))] overflow-hidden rounded-lg border bg-[#0B0D14] transition-colors ${borderTone}`}
      >
        <button
          type="button"
          disabled={disabled}
          onClick={onAction}
          onFocus={() => animateHover(true)}
          onBlur={() => animateHover(false)}
          title={actionHint}
          className="relative block h-full w-full cursor-pointer overflow-hidden bg-[#131624] text-left transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CardImage
            imgRef={imgRef}
            src={card.imageUrl}
            alt={card.name}
            variant="240w"
            srcSetVariants={["240w", "400w"]}
            sizes="(min-width: 1024px) 180px, 140px"
            priority={priority}
            className="h-full w-full object-cover will-change-transform"
          />
          {isBattlefield && bfSelected && (
            <span className="font-mono absolute top-1.5 right-1.5 z-10 inline-flex items-center gap-0.5 rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-black shadow">
              <Check className="h-3 w-3" /> Selected
            </span>
          )}
          {!isBattlefield && copies > 0 && (
            <span className="font-mono absolute top-1.5 right-1.5 z-10 rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-black shadow">
              {copies}/{maxCopies}
            </span>
          )}
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 border-t border-zinc-800/80 bg-gradient-to-t from-[#09090B] via-[#09090B]/95 to-[#09090B]/80 px-2 py-1 backdrop-blur-xs">
          <p className="line-clamp-1 text-[11px] font-semibold text-white">
            {card.name}
          </p>
          {(hasMeta || description) && (
            <div ref={detailsRef} className="h-0 overflow-hidden opacity-0">
              {hasMeta && (
                <p className="font-mono text-[10px] text-zinc-300">
                  {card.energy !== null ? `Energy ${card.energy}` : ""}
                  {card.energy !== null && card.might !== null ? " · " : ""}
                  {card.might !== null ? `Might ${card.might}` : ""}
                </p>
              )}
              {description && (
                <ScrollableCardDescription
                  text={description}
                  active={hovered}
                  maxHeightClass="max-h-24"
                  textClassName="text-[10px] leading-snug"
                  fadeFromClass="from-[#09090B]"
                  onBodyClick={!disabled ? onAction : undefined}
                  className="mt-1"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
