import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { CatalogCard } from "@/types/catalog";
import { HERO_ORBIT_SLOTS } from "@/lib/storefront/hero-orbit-slots";
import { preloadAndDecodeImages } from "@/services/image-preloader";
import { CardImage } from "@/components/ui/CardImage";

interface HeroOrbitCardsProps {
  cards: CatalogCard[];
  paused: boolean;
  onSelect: (card: CatalogCard) => void;
}

export function HeroOrbitCards({ cards, paused, onSelect }: HeroOrbitCardsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const elapsedRef = useRef(0);
  const [dealtKey, setDealtKey] = useState("");

  const visibleCards = cards.slice(0, HERO_ORBIT_SLOTS.length);
  const deckKey = visibleCards.map((c) => c.id).join(",");
  const isDealt = Boolean(deckKey) && dealtKey === deckKey;

  useEffect(() => {
    if (!deckKey) return;
    let cancelled = false;
    let dealTl: gsap.core.Timeline | null = null;
    const container = containerRef.current;
    const nodes = visibleCards.map((_, i) => cardRefs.current[i]).filter((n): n is HTMLButtonElement => Boolean(n));
    if (!container || nodes.length === 0) return;

    elapsedRef.current = 0;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nodes.forEach((node) => {
      gsap.killTweensOf(node);
      const centerX = cw / 2 - (node.offsetLeft + node.offsetWidth / 2);
      const centerY = ch / 2 - (node.offsetTop + node.offsetHeight / 2);
      gsap.set(node, { x: centerX, y: centerY, scale: 0.72, opacity: 0, rotation: 0 });
    });

    preloadAndDecodeImages(visibleCards.map((c) => c.imageUrl), "240w", 1500).then(() => {
      if (cancelled) return;
      if (reduced) {
        nodes.forEach((node, i) => {
          const rot = HERO_ORBIT_SLOTS[i]?.baseRot ?? 0;
          gsap.set(node, { x: 0, y: 0, scale: 1, rotation: rot });
        });
        setDealtKey(deckKey);
        return;
      }

      dealTl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) setDealtKey(deckKey);
        },
      });

      nodes.forEach((node, i) => {
        const slot = HERO_ORBIT_SLOTS[i];
        if (!slot) return;
        dealTl!.to(node, {
          x: Math.cos(slot.phase) * slot.rx,
          y: Math.sin(slot.phase) * slot.ry,
          scale: 1,
          opacity: 0.8,
          rotation: slot.baseRot + Math.sin(slot.phase * 0.8) * 3.5,
          duration: 0.7,
          ease: "power3.out",
        }, i * 0.045);
      });
    });

    return () => {
      cancelled = true;
      dealTl?.kill();
      nodes.forEach((node) => gsap.killTweensOf(node));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckKey]);

  useEffect(() => {
    if (!isDealt) return;
    const nodes = cardRefs.current.filter((n): n is HTMLButtonElement => Boolean(n));
    if (nodes.length > 0) gsap.set(nodes, { clearProps: "opacity" });
  }, [isDealt]);

  useEffect(() => {
    if (!isDealt || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const tick = (_time: number, deltaMs: number) => {
      elapsedRef.current += Math.min(deltaMs, 50) / 1000;
      for (let i = 0; i < HERO_ORBIT_SLOTS.length; i += 1) {
        const node = cardRefs.current[i];
        const slot = HERO_ORBIT_SLOTS[i];
        if (!node || !slot) continue;
        const angle = slot.phase + elapsedRef.current * slot.speed;
        gsap.set(node, {
          x: Math.cos(angle) * slot.rx,
          y: Math.sin(angle) * slot.ry,
          rotation: slot.baseRot + Math.sin(angle * 0.8) * 3.5,
        });
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [isDealt, paused]);

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 z-0">
      {visibleCards.map((card, idx) => {
        const slot = HERO_ORBIT_SLOTS[idx];
        const badge = card.energy !== null ? String(card.energy) : (card.domains[0]?.slice(0, 1).toUpperCase() ?? "R");
        return (
          <button
            key={card.id}
            ref={(el) => { cardRefs.current[idx] = el; }}
            type="button"
            onClick={() => onSelect(card)}
            aria-label={`Inspect ${card.name}`}
            style={{ left: `${slot.leftPct}%`, top: `${slot.topPct}%` }}
            className={`group pointer-events-auto absolute z-0 aspect-[5/7] cursor-pointer overflow-hidden rounded-xl border border-zinc-700/80 bg-zinc-950 p-1 shadow-[0_14px_30px_rgba(0,0,0,0.75)] transition-colors duration-200 will-change-transform hover:z-20 hover:border-white hover:opacity-100 ${
              isDealt ? "opacity-80" : "opacity-0"
            } ${slot.sizeClass}`}
          >
            <CardImage
              src={card.imageUrl}
              alt={card.name}
              variant="240w"
              srcSetVariants={["240w", "400w"]}
              sizes="112px"
              priority
              wrapperClassName="rounded-lg"
              className="h-full w-full rounded-lg object-cover transition duration-300 group-hover:scale-[1.04]"
            />
            <span className="font-mono absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-zinc-900 bg-white text-[10px] font-bold text-black shadow">
              {badge}
            </span>
          </button>
        );
      })}
    </div>
  );
}
