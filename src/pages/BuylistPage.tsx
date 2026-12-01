import { useMemo, useState, type FormEvent } from "react";
import { Camera, CheckCircle2, Plus, Search, Trash2 } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { useAuthUser } from "@/hooks/useAuthUser";
import { useCatalog } from "@/hooks/useCatalog";
import { useStoreListings } from "@/hooks/useStoreListings";
import {
  computeBuylistQuotePhp,
  submitBuylist,
  type BuylistItem,
} from "@/services/buylist";
import { CardScannerModal } from "@/components/scanner/CardScannerModal";
import { formatPhp } from "@/lib/format";
import type { CatalogCard } from "@/types/catalog";

export function BuylistPage() {
  const { user } = useAuthUser();
  const { cards } = useCatalog();
  const { listings } = useStoreListings();
  const [items, setItems] = useState<BuylistItem[]>([]);
  const [payoutMethod, setPayoutMethod] = useState<"store_credit" | "gcash">(
    "store_credit",
  );
  const [email, setEmail] = useState(user?.email ?? "");
  const [search, setSearch] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return cards.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 6);
  }, [cards, search]);

  const addCard = (card: CatalogCard) => {
    const quote = computeBuylistQuotePhp(card, listings, payoutMethod);
    setItems((prev) => {
      const existing = prev.find((i) => i.cardSlug === card.slug);
      if (existing) {
        return prev.map((i) =>
          i.cardSlug === card.slug ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          cardSlug: card.slug,
          cardName: card.name,
          imageUrl: card.imageUrl,
          quantity: 1,
          unitQuotePhp: quote,
        },
      ];
    });
    setSearch("");
  };

  const totalQuote = items.reduce(
    (s, i) => s + i.unitQuotePhp * i.quantity,
    0,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || items.length === 0) return;
    setBusy(true);
    try {
      await submitBuylist({
        userId: user?.id,
        customerEmail: email || user?.email || "",
        payoutMethod,
        items,
      });
      setSubmitted(true);
      setItems([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <StoreLayout>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Instant Buylist &amp; Trade-In
            </h1>
            <p className="text-sm text-slate-400">
              Scan or search your Riftbound pulls for an instant PHP quote.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="font-mono inline-flex items-center gap-2 rounded-lg bg-[#00E5FF] px-4 py-2 text-xs font-bold text-[#0B0D14]"
          >
            <Camera className="h-4 w-4" />
            Scan Pulls
          </button>
        </div>

        {submitted && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            Buylist quote submitted! Our team will email you shipping/meetup instructions.
          </div>
        )}

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search card to sell or trade in..."
            className="w-full rounded-lg border border-[#262B40] bg-[#131624] py-2.5 pr-3 pl-9 text-sm text-white"
          />
          {matches.length > 0 && (
            <div className="mt-1 space-y-1 rounded-lg border border-[#262B40] bg-[#131624] p-2">
              {matches.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => addCard(c)}
                  className="flex w-full items-center justify-between rounded px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-[#1E2235]"
                >
                  <span>{c.name}</span>
                  <span className="font-mono flex items-center gap-1 text-[#F5B841]">
                    {formatPhp(computeBuylistQuotePhp(c, listings, payoutMethod))}
                    <Plus className="h-3.5 w-3.5 text-[#00E5FF]" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[#1E2235] bg-[#131624] p-5">
          <div className="space-y-2">
            {items.length === 0 ? (
              <p className="text-xs text-slate-400">No cards added yet.</p>
            ) : (
              items.map((item) => (
                <div key={item.cardSlug} className="flex items-center justify-between rounded-lg bg-[#0B0D14] px-3 py-2 text-xs">
                  <span>{item.quantity}x {item.cardName}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-[#F5B841]">
                      {formatPhp(item.unitQuotePhp * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setItems((p) => p.filter((x) => x.cardSlug !== item.cardSlug))}
                      className="text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={payoutMethod}
              onChange={(e) => setPayoutMethod(e.target.value as "store_credit" | "gcash")}
              className="rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-white"
            >
              <option value="store_credit">Store Credit (65% Value)</option>
              <option value="gcash">GCash Cashout (55% Value)</option>
            </select>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email for quote confirmation"
              className="rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[#1E2235] pt-4">
            <span className="font-mono text-sm font-bold text-white">
              Total Quote: <span className="text-[#F5B841]">{formatPhp(totalQuote)}</span>
            </span>
            <button
              type="submit"
              disabled={busy || items.length === 0}
              className="font-mono rounded-lg bg-[#00E5FF] px-5 py-2.5 text-xs font-bold text-[#0B0D14] disabled:opacity-50"
            >
              {busy ? "Submitting..." : "Submit Buylist"}
            </button>
          </div>
        </form>
      </div>

      <CardScannerModal open={scannerOpen} cards={cards} onClose={() => setScannerOpen(false)} onSelectCard={addCard} />
    </StoreLayout>
  );
}
