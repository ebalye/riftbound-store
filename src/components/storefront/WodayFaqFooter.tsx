import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import { FEATURES } from "@/lib/features";

const FAQS = [
  {
    q: "How are singles priced and paid for?",
    a: FEATURES.xenditCheckout
      ? "All singles are priced in Philippine Pesos (₱). Checkout supports GCash, Maya, QRPH, credit/debit cards via Xendit, and manual bank transfer."
      : "All singles are priced in Philippine Pesos (₱). Checkout currently supports manual bank transfer (GCash, Maya, QRPH, and cards via Xendit are coming soon).",
  },
  {
    q: "How does shipping work?",
    a: "Orders ship via LBC or J&T Express with tracking numbers posted directly to your account and sent by email.",
  },
  {
    q: "Can I buy missing cards straight from a deck list?",
    a: "Yes. Open the Deckbuilder, build or import a deck, and click Buy Missing to add any available in-stock singles to your cart in one click.",
  },
  {
    q: "Can I sell or trade in cards?",
    a: "Use the Buylist page to search cards, queue your trade-in quantities, and submit a quote.",
  },
];

export function WodayFaqFooter() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="snap-start scroll-mt-20 bg-black text-white">
      <section className="mx-auto grid max-w-[1220px] gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <h2 data-text-anim="slide-left" className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p data-text-anim="fade-up" data-text-delay="0.08" className="max-w-sm text-sm leading-relaxed text-zinc-400">
            Quick answers about singles stock, local payment methods, shipping, and deckbuilding.
          </p>
          <Link
            to="/catalog"
            className="inline-block rounded-full bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
          >
            Explore Catalog
          </Link>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} data-text-anim="slide-right" data-text-delay={String(idx * 0.05)} className="rounded-2xl bg-[#111113] px-5 py-4">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-sm font-medium text-white"
                >
                  <span>{item.q}</span>
                  {isOpen ? <Minus className="h-4 w-4 shrink-0 text-zinc-400" /> : <Plus className="h-4 w-4 shrink-0 text-zinc-400" />}
                </button>
                {isOpen && <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-zinc-900 px-4 py-12 sm:px-6">
        <div className="mx-auto flex max-w-[1220px] flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Karl Evalle" className="h-7 w-7 object-contain" />
            <div>
              <p className="font-display text-sm font-bold text-white">Karl Evalle</p>
              <p className="text-xs text-zinc-500">Personal Card Store &amp; Deckbuilder</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-zinc-400">
            <Link to="/catalog" className="hover:text-white">Catalog</Link>
            <Link to="/deckbuilder" className="hover:text-white">Deckbuilder</Link>
            {FEATURES.binder && (
              <Link to="/binder" className="hover:text-white">Binder</Link>
            )}
            {FEATURES.buylist && (
              <Link to="/buylist" className="hover:text-white">Buylist</Link>
            )}
            {FEATURES.metaHub && (
              <Link to="/meta" className="hover:text-white">Meta</Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
