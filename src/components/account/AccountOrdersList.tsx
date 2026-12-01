import { Link } from "react-router-dom";
import { ExternalLink, Package } from "lucide-react";
import type { Order } from "@/types/store";
import {
  formatFulfillmentStatus,
  formatPhp,
  formatShortDate,
} from "@/lib/format";
import { getCourierTrackingUrl } from "@/lib/tracking";

export function AccountOrdersList({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-8 text-center text-sm text-slate-400">
        You haven&apos;t placed any orders yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div
          key={order.id}
          className="flex flex-col gap-3 rounded-xl border border-[#1E2235] bg-[#131624] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#00E5FF]" />
              <span className="font-mono text-sm font-bold text-white">
                {order.order_number}
              </span>
              <span className="text-xs text-slate-400">
                {formatShortDate(order.created_at)}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {(order.order_items ?? [])
                .map((i) => `${i.quantity}x ${i.card_name}`)
                .join(", ")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono rounded-full bg-[#0B0D14] px-2.5 py-1 text-xs text-slate-200">
              {order.payment_status} ·{" "}
              {formatFulfillmentStatus(order.fulfillment_status)}
            </span>
            <span className="font-mono text-sm font-bold text-[#F5B841]">
              {formatPhp(Number(order.total_php))}
            </span>
            {order.payment_status === "pending" && (
              <Link
                to={`/checkout/success?order=${order.order_number}`}
                className="font-mono rounded-lg bg-[#00E5FF] px-3 py-1.5 text-xs font-bold text-[#0B0D14]"
              >
                Upload Proof
              </Link>
            )}
            {order.tracking_number && (
              <a
                href={getCourierTrackingUrl(order.courier, order.tracking_number)}
                target="_blank"
                rel="noreferrer"
                className="font-mono inline-flex items-center gap-1 rounded-lg border border-[#00E5FF]/50 px-3 py-1.5 text-xs font-semibold text-[#00E5FF] hover:bg-[#00E5FF]/10"
              >
                <ExternalLink className="h-3 w-3" />
                Track ({order.courier || "LBC"})
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
