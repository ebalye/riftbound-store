import { Link } from "react-router-dom";
import { BookMarked, Layers, Search } from "lucide-react";
import { FEATURES } from "@/lib/features";

const CONNECTIONS = [
  { to: "/catalog", label: "Catalog", icon: Search },
  { to: "/deckbuilder", label: "Deckbuilder", icon: Layers },
  ...(FEATURES.binder ? [{ to: "/binder", label: "Binder", icon: BookMarked }] : []),
];

export function WodayConnectorBand() {
  return (
    <section className="snap-start scroll-mt-20 px-4 py-20 text-center text-white sm:px-6 sm:py-24">
      <div className="mx-auto max-w-xl space-y-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 p-2">
          <img src="/logo.png" alt="Karl Evalle monogram" className="h-full w-full object-contain" />
        </div>

        <h2 data-text-anim="clip-reveal" className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          One personal vault connecting singles, binders, and 40-card deck lists.
        </h2>

        <div className="flex items-center justify-center gap-6 sm:gap-10">
          {CONNECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col items-center gap-2.5 text-zinc-400 transition hover:text-white"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-800 bg-[#111113] transition group-hover:-translate-y-0.5 group-hover:border-white">
                  <Icon className="h-5 w-5 text-white" />
                </span>
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <p data-text-anim="fade-up" data-text-delay="0.08" className="text-xs text-zinc-500">
          All inventory priced in PHP (₱) with local LBC &amp; J&amp;T Express fulfillment.
        </p>
      </div>
    </section>
  );
}
