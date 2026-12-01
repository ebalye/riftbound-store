import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";

interface FeatureLockedPageProps {
  title: string;
  description: string;
}

export function FeatureLockedPage({
  title,
  description,
}: FeatureLockedPageProps) {
  return (
    <StoreLayout>
      <section className="mx-auto max-w-xl px-4 py-20 sm:px-6">
        <div className="rounded-[28px] border border-zinc-800 bg-[#111113] p-8 text-center text-white">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-300">
            <Lock className="h-5 w-5" />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">
            Feature Locked
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            {description}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
            >
              Return to Storefront
            </Link>
            <Link
              to="/deckbuilder"
              className="rounded-full border border-zinc-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:border-white"
            >
              Open Deckbuilder
            </Link>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
