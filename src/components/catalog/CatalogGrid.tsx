import { useEffect, useMemo, useRef, useState } from "react";
import type { CatalogCard } from "@/types/catalog";
import type { StoreListing } from "@/types/store";
import { useCatalogRowScrollEffects } from "@/hooks/useGsapAnimations";
import { preloadCardImages } from "@/services/image-preloader";
import { CatalogCardTile } from "@/components/catalog/CatalogCardTile";

const BATCH_SIZE = 20;

function getColumnsCount(): number {
  if (typeof window === "undefined") return 5;
  if (window.innerWidth >= 1024) return 5;
  if (window.innerWidth >= 768) return 4;
  if (window.innerWidth >= 640) return 3;
  return 2;
}

interface CatalogGridProps {
  loading: boolean;
  results: CatalogCard[];
  listingBySlug: Map<string, StoreListing>;
  resetKey: string;
}

export function CatalogGrid({ loading, results, listingBySlug, resetKey }: CatalogGridProps) {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [cols, setCols] = useState(getColumnsCount);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onResize = () => setCols(getColumnsCount());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const rows = useMemo(() => {
    const slice = results.slice(0, visibleCount);
    const grouped: CatalogCard[][] = [];
    for (let i = 0; i < slice.length; i += cols) grouped.push(slice.slice(i, i + cols));
    return grouped;
  }, [results, visibleCount, cols]);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
  }, [resetKey]);

  useEffect(() => {
    preloadCardImages(
      results.slice(visibleCount, visibleCount + BATCH_SIZE).map((c) => c.imageUrl),
      BATCH_SIZE,
      "400w",
    );
  }, [results, visibleCount]);

  useCatalogRowScrollEffects(scrollerRef, `${loading}-${rows.length}-${cols}`);

  useEffect(() => {
    const el = sentinelRef.current;
    const root = scrollerRef.current;
    if (!el || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(results.length, c + BATCH_SIZE));
        }
      },
      { root },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [results.length]);

  return (
    <div
      ref={scrollerRef}
      className="min-h-0 flex-1 snap-y snap-mandatory space-y-4 overflow-y-auto scroll-smooth py-2 pr-1"
    >
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 15 }).map((_, i) => (
            <div key={i} className="aspect-[5/8] animate-pulse rounded-xl bg-[#131624]" />
          ))}
        </div>
      ) : (
        <>
          {rows.map((row, idx) => (
            <div
              key={idx}
              data-gsap-row
              className="grid origin-center snap-start grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
            >
              {row.map((card) => (
                <CatalogCardTile
                  key={card.id}
                  card={card}
                  listing={listingBySlug.get(card.slug)}
                  priority={idx < 2}
                />
              ))}
            </div>
          ))}
          <div ref={sentinelRef} className="h-8" />
        </>
      )}
    </div>
  );
}
