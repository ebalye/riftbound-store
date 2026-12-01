import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { DashboardKpiCards } from "@/components/dashboard/DashboardKpiCards";
import { OrderRow } from "@/components/dashboard/OrderRow";
import { fetchOrdersAdmin } from "@/services/orders";
import { fetchAllListingsAdmin } from "@/services/listings";
import type { Order, StoreListing } from "@/types/store";

const TABS = [
  "all",
  "unfulfilled_paid",
  "awaiting_payment",
  "packing",
  "ready_for_shipping",
  "shipped",
] as const;

export function DashboardOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [listings, setListings] = useState<StoreListing[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    void fetchOrdersAdmin().then(setOrders);
    void fetchAllListingsAdmin().then(setListings);
  }, []);

  const kpis = useMemo(() => {
    const paidOrders = orders.filter((o) => o.payment_status === "paid");
    const revenue = paidOrders.reduce((sum, o) => sum + Number(o.total_php), 0);
    const unfulfilledPaid = paidOrders.filter(
      (o) => o.fulfillment_status === "unfulfilled",
    ).length;
    const activeStock = listings
      .filter((l) => l.is_active)
      .reduce((sum, l) => sum + l.stock_quantity, 0);
    return { revenue, unfulfilledPaid, total: orders.length, activeStock };
  }, [orders, listings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (
        tab === "unfulfilled_paid" &&
        !(order.payment_status === "paid" && order.fulfillment_status === "unfulfilled")
      )
        return false;
      if (
        tab === "awaiting_payment" &&
        order.payment_status !== "awaiting_payment" &&
        order.payment_status !== "pending"
      )
        return false;
      if (
        (tab === "packing" ||
          tab === "ready_for_shipping" ||
          tab === "shipped") &&
        order.fulfillment_status !== tab
      )
        return false;

      if (!q) return true;
      const inOrder =
        order.order_number.toLowerCase().includes(q) ||
        order.customer_email.toLowerCase().includes(q);
      const inItems = (order.order_items ?? []).some((i) =>
        i.card_name.toLowerCase().includes(q),
      );
      return inOrder || inItems;
    });
  }, [orders, tab, search]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardKpiCards
          paidRevenuePhp={kpis.revenue}
          unfulfilledPaidCount={kpis.unfulfilledPaid}
          totalOrdersCount={kpis.total}
          activeStockCount={kpis.activeStock}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  tab === t
                    ? "bg-white text-black"
                    : "border border-zinc-800 bg-[#111113] text-zinc-300 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {t.replace("_", " ")}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, email, or card..."
              className="w-full rounded-full border border-zinc-800 bg-[#111113] py-2 pr-3 pl-9 text-xs text-white placeholder-zinc-500 focus:border-white focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-zinc-800 bg-[#111113] p-8 text-center text-sm text-zinc-400">
              No orders found.
            </p>
          ) : (
            filtered.map((order) => <OrderRow key={order.id} order={order} />)
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
