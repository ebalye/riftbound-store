import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Layers, PackageCheck } from "lucide-react";
import gsap from "gsap";

interface StorefrontHeroProps {
  inStockCount: number;
  totalCopies: number;
}

export function StorefrontHero({
  inStockCount,
  totalCopies,
}: StorefrontHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-stagger]",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[#1E2235] bg-gradient-to-b from-[#131624] via-[#0B0D14] to-[#0B0D14]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <span
            data-hero-stagger
            className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[#F5B841]/35 bg-[#F5B841]/10 px-3 py-1 text-xs font-semibold text-[#F5B841]"
          >
            Riftbound: League of Legends TCG · Philippines
          </span>
          <h1
            data-hero-stagger
            className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            Curated Riftbound Singles, Ready to Ship
          </h1>
          <p
            data-hero-stagger
            className="text-sm leading-relaxed text-slate-400 sm:text-base"
          >
            Near Mint &amp; graded singles priced in PHP (₱). Checkout fast
            with GCash, Maya, QRPH, Cards, or Bank Transfer via Xendit.
          </p>
          <div data-hero-stagger className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/catalog"
              className="font-mono inline-flex items-center gap-2 rounded-lg bg-[#00E5FF] px-4 py-2.5 text-sm font-bold text-[#0B0D14] transition hover:brightness-110"
            >
              Browse Full Catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div data-hero-stagger className="grid grid-cols-2 gap-3 sm:w-auto">
          <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-4">
            <div className="font-mono flex items-center gap-2 text-xs text-slate-400">
              <Layers className="h-4 w-4 text-[#00E5FF]" />
              Unique Listings
            </div>
            <p className="font-display mt-1 text-2xl font-bold text-white">
              {inStockCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-4">
            <div className="font-mono flex items-center gap-2 text-xs text-slate-400">
              <PackageCheck className="h-4 w-4 text-[#F5B841]" />
              Copies in Stock
            </div>
            <p className="font-display mt-1 text-2xl font-bold text-white">
              {totalCopies}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
