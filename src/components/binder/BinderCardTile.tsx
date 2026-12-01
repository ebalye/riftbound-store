import { Minus, Plus, Trash2 } from "lucide-react";
import type { CollectionItem } from "@/services/binder";
import { formatPhp } from "@/lib/format";

interface BinderCardTileProps {
  item: CollectionItem;
  onUpdateQty: (id: string, qty: number) => void;
}

export function BinderCardTile({ item, onUpdateQty }: BinderCardTileProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-[#1E2235] bg-[#131624]">
      <div className="relative aspect-[5/7] bg-[#0B0D14]">
        {item.image_url && (
          <img
            src={item.image_url}
            alt={item.card_name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
        <span className="font-mono absolute top-2 right-2 rounded bg-[#0B0D14]/90 px-2 py-0.5 text-xs font-bold text-[#F5B841]">
          ×{item.quantity}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div>
          <p className="line-clamp-1 text-sm font-semibold text-white">
            {item.card_name}
          </p>
          <p className="text-[11px] text-slate-400">
            {item.condition} · {item.finish}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="font-mono text-xs font-bold text-[#00E5FF]">
            {formatPhp(Number(item.estimated_price_php) * item.quantity)}
          </span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => onUpdateQty(item.id, item.quantity - 1)}
              className="rounded border border-[#262B40] p-1 text-slate-300 hover:border-[#00E5FF]"
            >
              {item.quantity === 1 ? (
                <Trash2 className="h-3 w-3 text-rose-400" />
              ) : (
                <Minus className="h-3 w-3" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onUpdateQty(item.id, item.quantity + 1)}
              className="rounded border border-[#262B40] p-1 text-slate-300 hover:border-[#00E5FF]"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
