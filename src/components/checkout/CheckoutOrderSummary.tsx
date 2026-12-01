import type { CartItem } from "@/types/store";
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
              <div className="relative h-16 w-12 shrink-0 rounded-md border border-slate-200 bg-white p-0.5">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.cardName}
                    className="h-full w-full rounded object-cover"
                  />
                )}
                <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-600 px-1 text-[11px] font-bold text-white">
                  {item.quantity}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {item.cardName}
                </p>
                <p className="text-xs text-slate-500">
                  {item.condition} · {item.finish}
                </p>
              </div>
            </div>
            <span className="text-sm font-medium text-slate-900">
              {formatPhp(item.unitPricePhp * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <input
        type="text"
        value={customerNote}
        onChange={(e) => onCustomerNoteChange(e.target.value)}
        placeholder="Order note (optional, e.g. meetup notes)"
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none"
      />

      <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span>{formatPhp(subtotalPhp)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Shipping</span>
          <span>
            {shippingFeePhp > 0 ? formatPhp(shippingFeePhp) : "Free"}
          </span>
        </div>
        <div className="flex items-baseline justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
          <span>Total</span>
          <span>
            <span className="mr-1.5 text-xs font-normal text-slate-500">
              PHP
            </span>
            {formatPhp(totalPhp)}
          </span>
        </div>
      </div>
    </div>
  );
}
