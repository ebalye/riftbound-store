import type { CartItem } from "@/types/store";
import { CardImage } from "@/components/ui/CardImage";
import { formatPhp } from "@/lib/format";

interface CheckoutOrderSummaryProps {
  items: CartItem[];
  subtotalPhp: number;
  shippingFeePhp: number;
  customerNote: string;
  onCustomerNoteChange: (note: string) => void;
}

export function CheckoutOrderSummary({
  items,
  subtotalPhp,
  shippingFeePhp,
  customerNote,
  onCustomerNoteChange,
}: CheckoutOrderSummaryProps) {
  const totalPhp = subtotalPhp + shippingFeePhp;

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.listingId}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-12 shrink-0 rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
                <CardImage
                  src={item.imageUrl}
                  alt={item.cardName}
                  variant="120w"
                  wrapperClassName="h-full w-full rounded"
                  className="h-full w-full object-cover"
                />
                <span className="font-mono absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-black">
                  {item.quantity}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  {item.cardName}
                </p>
                <p className="text-xs text-zinc-400">
                  {item.condition} · {item.finish}
                </p>
              </div>
            </div>
            <span className="font-mono text-sm font-medium text-white">
              {formatPhp(item.unitPricePhp * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <input
        type="text"
        value={customerNote}
        onChange={(e) => onCustomerNoteChange(e.target.value)}
        placeholder="Order note (optional, e.g. meetup schedule)"
        className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
      />

      <div className="space-y-2 border-t border-zinc-800 pt-4 text-sm">
        <div className="flex justify-between text-zinc-400">
          <span>Subtotal</span>
          <span className="font-mono text-zinc-200">{formatPhp(subtotalPhp)}</span>
        </div>
        <div className="flex justify-between text-zinc-400">
          <span>Shipping</span>
          <span className="font-mono text-zinc-200">
            {shippingFeePhp > 0 ? formatPhp(shippingFeePhp) : "Free"}
          </span>
        </div>
        <div className="flex items-baseline justify-between border-t border-zinc-800 pt-3 text-base font-bold text-white">
          <span>Total</span>
          <span className="font-mono">
            <span className="mr-1.5 text-xs font-normal text-zinc-400">
              PHP
            </span>
            {formatPhp(totalPhp)}
          </span>
        </div>
      </div>
    </div>
  );
}
