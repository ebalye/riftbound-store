import { Link } from "react-router-dom";
import type { Order } from "@/types/store";
import { formatFulfillmentStatus, formatPhp, formatShortDate } from "@/lib/format";

export function OrderRow({ order }: { order: Order }) {
  const items = order.order_items ?? [];
  const totalCopies = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <Link
      to={`/dashboard/orders/${order.id}`}
      className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-amber-500/40 md:flex-row md:items-center md:justify-between"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-bold text-white">
            {order.order_number}
          </span>
          <span className="text-xs text-slate-400">
            {formatShortDate(order.created_at)}
          </span>
        </div>
        <p className="text-xs text-slate-300">
          {order.shipping_address.firstName} {order.shipping_address.lastName} ·{" "}
          {order.customer_email}
        </p>
        <div className="flex items-center gap-2 pt-1">
          <div className="flex -space-x-2">
            {items.slice(0, 4).map((item) => (
              <img
                key={item.id}
                src={item.image_url ?? "/placeholder-card.png"}
                alt={item.card_name}
                className="h-9 w-7 rounded border border-slate-700 object-cover bg-slate-800"
              />
            ))}
          </div>
          <span className="text-xs text-slate-400">
            {items.length} cards ({totalCopies} copies)
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            order.payment_status === "paid"
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-amber-500/15 text-amber-300"
          }`}
        >
          {order.payment_status === "paid"
            ? `Paid via ${order.payment_channel ?? "Xendit"}`
            : order.payment_status === "pending"
              ? "Pending (Bank Transfer)"
              : order.payment_status}
        </span>
        <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200">
          {formatFulfillmentStatus(order.fulfillment_status)}
        </span>
        <span className="min-w-24 text-right text-sm font-bold text-amber-300">
          {formatPhp(Number(order.total_php))}
        </span>
      </div>
    </Link>
  );
}
