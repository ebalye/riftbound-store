import { Link } from "react-router-dom";
import type { Order } from "@/types/store";
import { CardImage } from "@/components/ui/CardImage";
import { formatFulfillmentStatus, formatPhp, formatShortDate } from "@/lib/format";

export function OrderRow({ order }: { order: Order }) {
  const items = order.order_items ?? [];
  const totalCopies = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <Link
      to={`/dashboard/orders/${order.id}`}
      className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-[#111113] p-4 transition hover:border-zinc-500 md:flex-row md:items-center md:justify-between"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-sm font-bold text-white">
            {order.order_number}
          </span>
          <span className="text-xs text-zinc-400">
            {formatShortDate(order.created_at)}
          </span>
        </div>
        <p className="text-xs text-zinc-300">
          {order.shipping_address.firstName} {order.shipping_address.lastName} ·{" "}
          {order.customer_email}
        </p>
        <div className="flex items-center gap-2 pt-1">
          <div className="flex -space-x-2">
            {items.slice(0, 4).map((item) => (
              <CardImage
                key={item.id}
                src={item.image_url}
                alt={item.card_name}
                variant="120w"
                wrapperClassName="h-9 w-7 shrink-0 rounded border border-zinc-700"
                className="h-full w-full object-cover"
              />
            ))}
          </div>
          <span className="text-xs text-zinc-400">
            {items.length} cards ({totalCopies} copies)
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            order.payment_status === "paid"
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-zinc-800 text-zinc-300"
          }`}
        >
          {order.payment_status === "paid"
            ? `Paid via ${order.payment_channel ?? "Xendit"}`
            : order.payment_status === "pending"
              ? "Pending (Bank Transfer)"
              : order.payment_status}
        </span>
        <span className="rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs font-medium text-zinc-300">
          {formatFulfillmentStatus(order.fulfillment_status)}
        </span>
        <span className="font-mono min-w-24 text-right text-sm font-bold text-white">
          {formatPhp(Number(order.total_php))}
        </span>
      </div>
    </Link>
  );
}
