import { BookOpen, Layers, ShieldCheck } from "lucide-react";
import { FEATURES } from "@/lib/features";

const PILLARS = [
  {
    icon: ShieldCheck,
    eyebrow: "Direct Store",
    title: "Live PHP inventory.",
    body: "Every listed card reflects real stock counts reserved atomically on checkout.",
    pills: [
      "Near Mint",
      FEATURES.xenditCheckout ? "GCash & Maya" : "Bank Transfer",
      "LBC & J&T",
    ],
  },
  {
    icon: Layers,
    eyebrow: "Deckbuilder",
    title: "Build & test fast.",
    body: "Validate 40-card mainboards, 12 runes, and 3 battlefields in one workspace.",
    pills: ["Energy Curve", "Hand Sim", "Buy Missing"],
  },
  {
    icon: BookOpen,
    eyebrow: "Account & Vault",
    title: "Track orders & lists.",
    body: "Browse the full card catalog, save 40-card deck lists, and track your store orders.",
    pills: [
      "Card Catalog",
      "Saved Decks",
      ...(FEATURES.binder ? ["My Binder"] : []),
      ...(FEATURES.buylist ? ["Instant Buylist"] : []),
      ...(FEATURES.metaHub ? ["Meta Hub"] : []),
    ],
  },
];

export function WodayPillarsGrid() {
  return (
    <section className="snap-start scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-[1220px] gap-5 md:grid-cols-3">
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          const anim = idx === 0 ? "slide-left" : idx === 1 ? "fade-up" : "slide-right";
          return (
            <div
              key={item.eyebrow}
              data-text-anim={anim}
              data-text-delay={String(idx * 0.06)}
              className="flex flex-col justify-between rounded-[28px] border border-zinc-800 bg-[#111113] p-7 text-white"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-5 text-xs font-medium text-zinc-400">{item.eyebrow}</p>
                <h3 className="font-display mt-1 text-2xl font-bold tracking-tight text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{item.body}</p>
              </div>
              <div className="mt-6 flex flex-wrap gap-1.5">
                {item.pills.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-300"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
