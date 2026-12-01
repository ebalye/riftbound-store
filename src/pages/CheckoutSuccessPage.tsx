import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, ExternalLink, Loader2 } from "lucide-react";
import { verifyCheckoutOrder } from "@/services/orders";
import { clearCart } from "@/lib/cart/cart-store";
import { formatDeliveryMethod, formatPhp } from "@/lib/format";
import { getCourierTrackingUrl } from "@/lib/tracking";
import { BankTransferProofUpload } from "@/components/checkout/BankTransferProofUpload";
import type { Order } from "@/types/store";

export function CheckoutSuccessPage() {
  const [params] = useSearchParams();
  const orderNumber = params.get("order") ?? "";
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    clearCart();
    if (!orderNumber) {
      setError("No order number provided.");
      setLoading(false);
      return;
    }
    verifyCheckoutOrder(orderNumber)
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load order");
        setLoading(false);
      });
  }, [orderNumber]);

  return (
    <div className="min-h-screen bg-[#fafafa] px-4 py-12 text-slate-900">
      <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            Verifying your Xendit payment...
          </div>
        ) : error || !order ? (
          <div className="space-y-3 text-center">
            <p className="font-semibold text-rose-600">{error}</p>
            <Link to="/" className="text-sm text-blue-600 underline">
              Return to Storefront
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-start gap-3">
              {order.payment_status === "pending" ? (
                <Clock className="mt-0.5 h-8 w-8 shrink-0 text-amber-500" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-8 w-8 shrink-0 text-emerald-600" />
              )}
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Order {order.order_number}
                </p>
                <h1 className="text-2xl font-bold">
                  {order.payment_status === "pending"
                    ? `Order Pending, ${order.shipping_address.firstName}`
                    : `Thank you, ${order.shipping_address.firstName}!`}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Payment status:{" "}
                  <strong className="uppercase">{order.payment_status}</strong>
                  {order.payment_channel ? ` (${order.payment_channel})` : ""}
                </p>
              </div>
            </div>

            {order.payment_method === "bank_transfer" &&
              order.payment_status === "pending" && (
                <BankTransferProofUpload
                  orderNumber={order.order_number}
                  existingProofUrl={order.payment_proof_url}
                  existingReference={order.bank_reference}
                  onSubmitted={(url, ref) =>
                    setOrder({
                      ...order,
                      payment_proof_url: url,
                      bank_reference: ref,
                    })
                  }
                />
              )}

            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
              {(order.order_items ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3.5 text-sm"
                >
                  <div>
                    <p className="font-medium">
                      {item.card_name} × {item.quantity}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.condition} · {item.finish}
                    </p>
                  </div>
                  <span className="font-semibold">
                    {formatPhp(Number(item.line_total_php))}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 text-sm text-slate-600">
              <p>
                <strong>Delivery:</strong>{" "}
                {formatDeliveryMethod(order.delivery_method)}
              </p>
              <p>
                <strong>Total Paid:</strong>{" "}
                {formatPhp(Number(order.total_php))}
              </p>
              {order.tracking_number && (
                <p className="pt-1">
                  <a
                    href={getCourierTrackingUrl(
                      order.courier,
                      order.tracking_number,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Track Here ({order.courier || "LBC"} · {order.tracking_number})
                  </a>
                </p>
              )}
            </div>

            <Link
              to="/"
              className="inline-flex rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Continue shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
