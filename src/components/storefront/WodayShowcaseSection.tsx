import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { CatalogCard } from "@/types/catalog";
import { CardImage } from "@/components/ui/CardImage";
import { StickyRoundedCard } from "@/components/ui/StickyRoundedCard";

interface WodayShowcaseSectionProps {
  cards: CatalogCard[];
}

const FEATURE_PILLS = [
  "40-Card Mainboard",
  "12 Runes",
  "3 Battlefields",
  "8-Card Sideboard",
  "1-Click Buy Missing",
];

export function WodayShowcaseSection({ cards }: WodayShowcaseSectionProps) {
  return (
    <section className="snap-start scroll-mt-20 px-4 py-8 sm:px-6">
      <StickyRoundedCard className="px-6 py-14 sm:px-12 sm:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <p data-text-anim="fade-up" className="text-xs font-medium text-zinc-500">Built for every match.</p>
          <h2 data-text-anim="scale-pop" data-text-delay="0.06" className="font-display mt-2 text-3xl font-bold tracking-tight text-black sm:text-5xl">
            One store. Endless decks.
          </h2>
          <p data-text-anim="fade-up" data-text-delay="0.12" className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
            Build legal lists, check your energy curve, simulate opening hands, and add missing cards directly to your cart.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {FEATURE_PILLS.map((pill) => (
              <span
                key={pill}
                className="rounded-full bg-zinc-100 px-3.5 py-1.5 text-xs font-medium text-zinc-700"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-5xl rounded-2xl border border-zinc-800 bg-[#0A0A0B] p-4 text-white sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
            <span className="font-mono text-xs text-zinc-400">Deckbuilder · Sample Draw</span>
            <Link
              to="/deckbuilder"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
            >
              Open Deckbuilder <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {cards.slice(0, 5).map((card) => (
              <Link
                key={card.id}
                to={`/cards/${card.slug}`}
                className="group aspect-[5/7] overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 transition duration-200 hover:-translate-y-0.5 hover:border-white"
              >
                <CardImage
                  src={card.imageUrl}
                  alt={card.name}
                  variant="240w"
                  srcSetVariants={["240w", "400w"]}
                  sizes="(min-width: 640px) 180px, 45vw"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </Link>
            ))}
          </div>
        </div>
      </StickyRoundedCard>
    </section>
  );
}
