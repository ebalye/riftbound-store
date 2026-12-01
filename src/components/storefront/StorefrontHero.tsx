import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowDown, ArrowRight, Shuffle } from "lucide-react";
import gsap from "gsap";
import type { CatalogCard } from "@/types/catalog";
import type { StoreListing } from "@/types/store";
import { CardImage } from "@/components/ui/CardImage";
import { StickyRoundedCard } from "@/components/ui/StickyRoundedCard";
import { KarutaCardModal } from "@/components/storefront/KarutaCardModal";
import { FEATURES } from "@/lib/features";

interface StorefrontHeroProps {
  inStockCount: number;
  totalCopies: number;
  showcaseCards: CatalogCard[];
  listingBySlug: Map<string, StoreListing>;
  onShuffle: () => void;
}

export function StorefrontHero({
  inStockCount,
  totalCopies,
  showcaseCards,
  listingBySlug,
  onShuffle,
}: StorefrontHeroProps) {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CatalogCard | null>(null);

  const reducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-stagger]",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.48, stagger: 0.07, ease: "power2.out", clearProps: "transform" },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleShopSingles = () => {
    const target = document.getElementById("singles-catalog");
    if (!target) return;
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 84);
    if (reducedMotion()) { window.scrollTo(0, top); return; }
    const proxy = { y: window.scrollY };
    gsap.to(proxy, { y: top, duration: 0.75, ease: "power3.inOut", onUpdate: () => window.scrollTo(0, proxy.y) });
  };

  const handleBrowseCatalog = () => {
    if (transitioning) return;
    if (reducedMotion() || !sectionRef.current) { navigate("/catalog"); return; }
    setTransitioning(true);
    gsap.to(sectionRef.current, { opacity: 0, y: -20, scale: 0.99, duration: 0.3, ease: "power2.in", onComplete: () => navigate("/catalog") });
  };

  return (
    <section ref={sectionRef} className="snap-start scroll-mt-20 px-4 pt-2 pb-16 sm:px-6">
      <StickyRoundedCard className="px-6 py-14 sm:px-12 sm:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <div data-hero-stagger className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-black p-2.5 shadow-sm">
            <img src="/logo.png" alt="Karl Evalle monogram" className="h-full w-full object-contain" />
          </div>

          <p data-hero-stagger className="text-xs font-medium tracking-wide text-zinc-500 sm:text-sm">
            Personal Card Store &amp; Deckbuilder · Manila
          </p>

          <h1 data-hero-stagger className="font-display mt-3 text-4xl font-bold tracking-tight text-black sm:text-6xl">
            Your collection, cleanly connected.
          </h1>

          <p data-hero-stagger className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            Near Mint singles and playsets priced in PHP (₱), paired with a fast 40-card deckbuilder, personal binder, and instant checkout.
          </p>

          <div data-hero-stagger className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={handleShopSingles} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-6 py-3.5 text-xs font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]">
              Shop Singles <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button type="button" disabled={transitioning} onClick={handleBrowseCatalog} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-300 bg-white px-6 py-3.5 text-xs font-semibold text-black transition hover:border-black active:scale-[0.98]">
              Browse Full Catalog <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <p data-hero-stagger className="mt-5 text-[11px] font-medium text-zinc-500">
            {inStockCount} Unique Listings &nbsp;·&nbsp; {totalCopies} Copies Ready &nbsp;·&nbsp;{" "}
            {FEATURES.xenditCheckout ? "GCash, Maya, QRPH & Bank" : "Bank Transfer Checkout"}
          </p>
        </div>

        <div data-hero-stagger className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0A0A0B] p-4 text-white sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              <span className="font-mono ml-2 text-[11px] text-zinc-400">Vault Preview</span>
            </div>
            <button
              type="button"
              onClick={onShuffle}
              className="font-mono inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-white hover:text-white"
            >
              <Shuffle className="h-3 w-3" /> Shuffle
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
            {showcaseCards.slice(0, 6).map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedCard(card)}
                aria-label={`Inspect ${card.name}`}
                className="group relative aspect-[5/7] cursor-pointer overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 transition duration-200 hover:-translate-y-0.5 hover:border-white"
              >
                <CardImage
                  src={card.imageUrl}
                  alt={card.name}
                  variant="240w"
                  srcSetVariants={["240w", "400w"]}
                  sizes="(min-width: 640px) 160px, 30vw"
                  priority
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </button>
            ))}
          </div>
        </div>
      </StickyRoundedCard>

      {selectedCard && (
        <KarutaCardModal card={selectedCard} listing={listingBySlug.get(selectedCard.slug)} onClose={() => setSelectedCard(null)} />
      )}
    </section>
  );
}
