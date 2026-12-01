import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Shuffle, X } from "lucide-react";
import { useModalTransition, useStaggerGrid } from "@/hooks/useGsapAnimations";
import { CardImage } from "@/components/ui/CardImage";
import type { CatalogCard } from "@/types/catalog";
import type { DeckState } from "@/types/deck";

interface HandSimulatorModalProps {
  open: boolean;
  deck: DeckState;
  onClose: () => void;
}

function buildShuffledLibrary(deck: DeckState): CatalogCard[] {
  const pool: CatalogCard[] = [];
  for (const entry of deck.mainboard) {
    for (let i = 0; i < entry.quantity; i++) {
      pool.push(entry.card);
    }
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function HandSimulatorModal({
  open,
  deck,
  onClose,
}: HandSimulatorModalProps) {
  const [library, setLibrary] = useState<CatalogCard[]>([]);
  const [hand, setHand] = useState<CatalogCard[]>([]);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const handRef = useRef<HTMLDivElement | null>(null);

  useModalTransition(panelRef, backdropRef, open);
  useStaggerGrid(handRef, "[data-gsap-card]", hand.length);

  const dealNewHand = useCallback(() => {
    const shuffled = buildShuffledLibrary(deck);
    setHand(shuffled.slice(0, 4));
    setLibrary(shuffled.slice(4));
  }, [deck]);

  useEffect(() => {
    if (open) dealNewHand();
  }, [open, dealNewHand]);

  if (!open) return null;

  const drawOne = () => {
    if (library.length === 0) return;
    setHand((prev) => [...prev, library[0]]);
    setLibrary((prev) => prev.slice(1));
  };

  return (
    <div
      ref={backdropRef}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl space-y-4 rounded-2xl border border-zinc-800 bg-[#111113] p-5 text-zinc-100 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Opening Hand Simulator
            </h2>
            <p className="font-mono text-[11px] text-zinc-400">
              {library.length} cards remaining in Main Deck
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close hand simulator"
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={handRef} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {hand.map((card, idx) => (
            <div
              key={`${card.slug}-${idx}`}
              data-gsap-card
              className="overflow-hidden rounded-xl border border-zinc-800 bg-[#09090B]"
            >
              <div className="aspect-[5/7] bg-[#09090B]">
                <CardImage
                  src={card.imageUrl}
                  alt={card.name}
                  variant="400w"
                  srcSetVariants={["240w", "400w", "full"]}
                  sizes="160px"
                  priority
                />
              </div>
              <p className="truncate px-2 py-1.5 text-center text-[11px] font-medium text-zinc-200">
                {card.name}
              </p>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={dealNewHand}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Mulligan (New 4)
          </button>
          <button
            type="button"
            disabled={library.length === 0}
            onClick={drawOne}
            className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#09090B] px-4 py-2 text-xs font-semibold text-white hover:border-white disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Draw Card
          </button>
        </div>
      </div>
    </div>
  );
}
