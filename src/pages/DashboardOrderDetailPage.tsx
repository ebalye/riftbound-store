import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Box, ExternalLink, PackageCheck, Truck } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { OrderEmailStatus } from "@/components/dashboard/OrderEmailStatus";
import { OrderPullSheetTable } from "@/components/dashboard/OrderPullSheetTable";
import {
  confirmBankTransferPayment,
  fetchOrderByIdAdmin,
  updateOrderFulfillment,
} from "@/services/orders";
import { formatDeliveryMethod, formatFulfillmentStatus } from "@/lib/format";
import { getCourierTrackingUrl } from "@/lib/tracking";
import type { Order } from "@/types/store";

export function DashboardOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [courier, setCourier] = useState("LBC");
  const [tracking, setTracking] = useState("");
  const [busy, setBusy] = useState(false);

  const loadOrder = useCallback(() => {
    if (!id) return;
    void fetchOrderByIdAdmin(id).then((data) => {
      setOrder(data);
      setCourier(data.courier || "LBC");
      setTracking(data.tracking_number ?? "");
    });
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const runAction = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
      loadOrder();
    } finally {
      setBusy(false);
    }
  };

  const handlePrepare = () => {
    if (!order) return;
    void runAction(() => updateOrderFulfillment(order.id, "packing"));
  };

  const handleForShipping = () => {
    if (!order) return;
    void runAction(() =>
      updateOrderFulfillment(order.id, "ready_for_shipping"),
    );
  };

  const handleSaveTracking = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = tracking.trim();
    if (!order || !trimmed) return;
    void runAction(() =>
      updateOrderFulfillment(order.id, "shipped", trimmed, courier),
    );
  };

  const handleConfirmTransfer = () => {
    if (!order) return;
    void runAction(() => confirmBankTransferPayment(order.id));
  };

  if (!order) {
    return (
      <DashboardLayout>
        <p className="text-sm text-slate-400">Loading order...</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-[#00E5FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Order {order.order_number}
            </h1>
            <p className="font-mono text-xs text-zinc-400">
              Payment: {order.payment_status} · Status:{" "}
              <span className="text-white">
                {formatFulfillmentStatus(order.fulfillment_status)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || order.fulfillment_status !== "unfulfilled"}
              onClick={handlePrepare}
              className="font-mono inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-700 bg-[#111113] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-white disabled:opacity-45"
            >
              <Box className="h-3.5 w-3.5 text-white" />
              Prepare
            </button>
            <button
              type="button"
              disabled={
                busy ||
                order.fulfillment_status === "ready_for_shipping" ||
                order.fulfillment_status === "shipped"
              }
              onClick={handleForShipping}
              className="font-mono inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-700 bg-[#111113] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-white disabled:opacity-45"
            >
              <PackageCheck className="h-3.5 w-3.5 text-white" />
              For Shipping
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <OrderPullSheetTable items={order.order_items ?? []} />

          <div className="space-y-4 rounded-2xl border border-zinc-800 bg-[#111113] p-4 text-sm">
            <div>
              <h3 className="font-mono text-xs font-semibold text-slate-400 uppercase">
                Shipping Details
              </h3>
              <p className="mt-1 font-medium text-white">
                {order.shipping_address.firstName}{" "}
                {order.shipping_address.lastName}
              </p>
              <p className="text-xs text-slate-300">
                {order.shipping_address.address1}{" "}
                {order.shipping_address.address2}
              </p>
              <p className="text-xs text-slate-300">
                {order.shipping_address.city}, {order.shipping_address.province}{" "}
                {order.shipping_address.postalCode}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {order.shipping_address.phone} · {order.customer_email}
              </p>
              <p className="mt-1 text-xs font-medium text-white">
                {formatDeliveryMethod(order.delivery_method)}
              </p>
              {order.meetup_location_name && (
                <p className="mt-0.5 text-xs text-zinc-400">
                  Meetup: {order.meetup_location_name}
                </p>
              )}
            </div>

            <form
              onSubmit={handleSaveTracking}
              className="space-y-2 border-t border-[#1E2235] pt-3"
            >
              <label className="font-mono block text-xs text-slate-400">
                Courier &amp; Tracking (emails customer on ship)
              </label>
              <select
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
                className="w-full rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-1.5 text-xs text-white focus:border-[#00E5FF] focus:outline-none"
              >
                <option value="LBC">LBC Express</option>
                <option value="J&T">J&amp;T Express</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={tracking}
                  onChange={(e) => setTracking(e.target.value)}
                  placeholder="Tracking #"
                  className="flex-1 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-1.5 text-xs text-white focus:border-[#00E5FF] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !tracking.trim()}
                  className="font-mono inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
                >
                  <Truck className="h-3.5 w-3.5" />
                  Ship
                </button>
              </div>
              {order.tracking_number && (
                <a
                  href={getCourierTrackingUrl(order.courier, order.tracking_number)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono inline-flex items-center gap-1.5 text-xs text-[#00E5FF] hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Track Here ({order.courier || "LBC"})
                </a>
              )}
            </form>

            {order.payment_method === "bank_transfer" && (
              <div className="space-y-2.5 border-t border-[#1E2235] pt-3">
                <h3 className="font-mono text-xs font-semibold text-slate-400 uppercase">
                  Bank Transfer Proof
                </h3>
                {order.bank_reference && (
                  <p className="text-xs text-slate-300">
                    Ref: <span className="font-mono">{order.bank_reference}</span>
                  </p>
                )}
                {order.payment_proof_url ? (
                  <a
                    href={order.payment_proof_url}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-lg border border-[#262B40]"
                  >
                    <img
                      src={order.payment_proof_url}
                      alt="Proof of payment"
                      className="max-h-48 w-full object-cover"
                    />
                  </a>
                ) : (
                  <p className="text-xs text-[#F5B841]">
                    No proof uploaded yet.
                  </p>
                )}
                {order.payment_status === "pending" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleConfirmTransfer}
                    className="w-full cursor-pointer rounded-full bg-white py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
                  >
                    {busy ? "Confirming..." : "Confirm Transfer (Mark Paid)"}
                  </button>
                )}
              </div>
            )}

            <OrderEmailStatus order={order} onUpdated={loadOrder} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
