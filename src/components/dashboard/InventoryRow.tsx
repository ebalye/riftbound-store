import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { StoreListing } from "@/types/store";
import { CardImage } from "@/components/ui/CardImage";
import { deleteListing, updateListingFields } from "@/services/listings";

interface InventoryRowProps {
  listing: StoreListing;
  onChanged: () => void;
}

export function InventoryRow({ listing, onChanged }: InventoryRowProps) {
  const [price, setPrice] = useState(String(listing.price_php));
  const [busy, setBusy] = useState(false);

  const runAction = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const savePrice = async () => {
    const num = Number(price);
    if (!Number.isFinite(num) || num < 0) return;
    await runAction(() => updateListingFields(listing.id, { price_php: num }));
  };

  const adjustStock = (delta: number) => {
    const next = Math.max(0, listing.stock_quantity + delta);
    void runAction(() =>
      updateListingFields(listing.id, { stock_quantity: next }),
    );
  };

  const toggleActive = () =>
    void runAction(() =>
      updateListingFields(listing.id, { is_active: !listing.is_active }),
    );

  const handleDelete = () => void runAction(() => deleteListing(listing.id));

  return (
    <tr className="border-t border-slate-800 text-sm">
      <td className="py-3 pr-4">
        <div className="flex items-center gap-3">
          <CardImage
            src={listing.image_url}
            alt={listing.card_name}
            variant="120w"
            wrapperClassName="h-12 w-9 shrink-0 rounded"
            className="h-full w-full object-cover"
          />
          <div>
            <p className="font-semibold text-white">{listing.card_name}</p>
            <p className="text-xs text-slate-400">
              {listing.public_code} · {listing.condition} · {listing.finish}
            </p>
          </div>
        </div>
      </td>
      <td className="py-3 pr-4">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">₱</span>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            onBlur={savePrice}
            className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white"
          />
        </div>
      </td>
      <td className="py-3 pr-4">
        <div className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900">
          <button
            type="button"
            disabled={busy}
            onClick={() => adjustStock(-1)}
            className="px-2 py-1 text-slate-300 hover:text-white disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="px-2.5 text-xs font-bold">
            {listing.stock_quantity}
          </span>
          <button
            type="button"
            disabled={busy}
            onClick={() => adjustStock(1)}
            className="px-2 py-1 text-slate-300 hover:text-white disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
      <td className="py-3 pr-4">
        <button
          type="button"
          disabled={busy}
          onClick={toggleActive}
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold disabled:opacity-50 ${
            listing.is_active
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-slate-800 text-slate-400"
          }`}
        >
          {listing.is_active ? "Active" : "Hidden"}
        </button>
      </td>
      <td className="py-3 text-right">
        <button
          type="button"
          disabled={busy}
          onClick={handleDelete}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400 disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}
