import { useRef, useState, type PointerEvent } from "react";
import { Move, Shuffle } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import type { StoreListing } from "@/types/store";
import { KarutaCardModal } from "@/components/storefront/KarutaCardModal";
import { CardImage } from "@/components/ui/CardImage";

interface KarutaTabletopSectionProps {
  cards: CatalogCard[];
  listingBySlug: Map<string, StoreListing>;
  onShuffle: () => void;
}

export function KarutaTabletopSection({
  cards,
  listingBySlug,
  onShuffle,
}: KarutaTabletopSectionProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const movedRef = useRef(false);
  const [offset, setOffset] = useState({ x: -160, y: -90 });
  const [dragging, setDragging] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CatalogCard | null>(null);

  const clampOffset = (nx: number, ny: number) => {
    const vp = viewportRef.current;
    const maxX = vp ? Math.max(240, 1520 - vp.clientWidth) : 480;
    const maxY = vp ? Math.max(220, 960 - vp.clientHeight) : 340;
    return {
      x: Math.max(-maxX, Math.min(32, nx)),
      y: Math.max(-maxY, Math.min(32, ny)),
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-karuta-ui]")) return;
    movedRef.current = false;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 6) movedRef.current = true;
    setOffset(clampOffset(start.ox + dx, start.oy + dy));
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <section id="karuta-board" aria-label="Interactive Riftbound Karuta Tabletop" className="relative h-[calc(100vh-4rem)] min-h-[580px] overflow-hidden border-b border-zinc-800 bg-[#09090B]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)", backgroundSize: "24px 24px" }}
      />

      <div
        data-karuta-ui
        className={`absolute top-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-zinc-700 bg-white px-4 py-2 text-black shadow-2xl transition-opacity duration-200 ${
          dragging ? "opacity-25" : "opacity-100"
        }`}
      >
        <span className="font-mono inline-flex items-center gap-1 rounded-full bg-black px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
          <Move className="h-3 w-3" />
          Drag Table
        </span>
        <span className="hidden text-xs font-medium text-zinc-800 sm:inline">
          Pan across random Riftbound cards · Click any card to inspect
        </span>
        <button
          type="button"
          onClick={onShuffle}
          className="font-mono inline-flex items-center gap-1 rounded-full border border-zinc-300 bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-black transition hover:bg-black hover:text-white active:scale-[0.97]"
        >
          <Shuffle className="h-3 w-3" />
          Shuffle
        </button>
      </div>

      <div
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`relative h-full w-full touch-none select-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div
          style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
          className="grid w-[1520px] grid-cols-8 gap-5 p-16 pt-24 will-change-transform"
        >
          {cards.map((card) => {
            const badge =
              card.energy !== null
                ? String(card.energy)
                : (card.domains[0]?.slice(0, 1).toUpperCase() ?? "R");
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  if (!movedRef.current) setSelectedCard(card);
                }}
                aria-label={`Inspect ${card.name}`}
                className="group relative aspect-[5/7] overflow-hidden rounded-xl border border-zinc-700/80 bg-zinc-950 p-1 shadow-[0_14px_30px_rgba(0,0,0,0.65)] transition duration-200 hover:-translate-y-0.5 hover:border-white focus-visible:outline-2 focus-visible:outline-white"
              >
                <CardImage
                  src={card.imageUrl}
                  alt={card.name}
                  variant="240w"
                  srcSetVariants={["240w", "400w"]}
                  sizes="180px"
                  draggable={false}
                  wrapperClassName="rounded-lg"
                  className="h-full w-full rounded-lg object-cover transition duration-300 group-hover:scale-[1.03]"
                />
                <span className="font-mono absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full border border-zinc-900 bg-white text-[11px] font-bold text-black shadow">
                  {badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <KarutaCardModal
        card={selectedCard}
        listing={selectedCard ? listingBySlug.get(selectedCard.slug) : undefined}
        onClose={() => setSelectedCard(null)}
      />
    </section>
  );
}
