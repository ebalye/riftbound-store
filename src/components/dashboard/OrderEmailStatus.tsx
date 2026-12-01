import { useState } from "react";
import { CheckCircle2, Mail, RotateCw, XCircle } from "lucide-react";
import type { Order } from "@/types/store";
import { formatShortDate } from "@/lib/format";
import { resendOrderEmail } from "@/services/orders";

interface OrderEmailStatusProps {
  order: Order;
  onUpdated: () => void;
}

export function OrderEmailStatus({ order, onUpdated }: OrderEmailStatusProps) {
  const [sending, setSending] = useState<"confirmation" | "shipped" | null>(
    null,
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleResend = async (type: "confirmation" | "shipped") => {
    if (sending) return;
    setSending(type);
    setFeedback(null);
    try {
      const res = await resendOrderEmail(order.id, type);
      setFeedback(
        res.sent
          ? `Email sent (${res.id ?? "ok"})`
          : (res.reason ?? "Email not sent"),
      );
      onUpdated();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setSending(null);
    }
  };

  return (
    <div className="space-y-3 border-t border-[#1E2235] pt-3">
      <div className="flex items-center gap-1.5">
        <Mail className="h-3.5 w-3.5 text-[#00E5FF]" />
        <h3 className="font-mono text-xs font-semibold text-slate-400 uppercase">
          Email Delivery
        </h3>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-medium text-slate-200">Order Confirmed</p>
            {order.confirmed_email_sent_at ? (
              <p className="flex items-center gap-1 text-[11px] text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Sent {formatShortDate(order.confirmed_email_sent_at)}
              </p>
            ) : (
              <p className="flex items-center gap-1 text-[11px] text-slate-400">
                <XCircle className="h-3 w-3" />
                Not sent
              </p>
            )}
          </div>
          {order.payment_status === "paid" && (
            <button
              type="button"
              disabled={sending !== null}
              onClick={() => void handleResend("confirmation")}
              className="font-mono inline-flex items-center gap-1 rounded-md border border-[#262B40] bg-[#0B0D14] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#00E5FF] disabled:opacity-50"
            >
              <RotateCw className="h-3 w-3" />
              {sending === "confirmation" ? "Sending..." : "Resend"}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-medium text-slate-200">Order Shipped</p>
            {order.shipped_email_sent_at ? (
              <p className="flex items-center gap-1 text-[11px] text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Sent {formatShortDate(order.shipped_email_sent_at)}
              </p>
            ) : (
              <p className="flex items-center gap-1 text-[11px] text-slate-400">
                <XCircle className="h-3 w-3" />
                Not sent
              </p>
            )}
          </div>
          {order.fulfillment_status === "shipped" && order.tracking_number && (
            <button
              type="button"
              disabled={sending !== null}
              onClick={() => void handleResend("shipped")}
              className="font-mono inline-flex items-center gap-1 rounded-md border border-[#262B40] bg-[#0B0D14] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#00E5FF] disabled:opacity-50"
            >
              <RotateCw className="h-3 w-3" />
              {sending === "shipped" ? "Sending..." : "Resend"}
            </button>
          )}
        </div>
      </div>

      {order.last_email_error && (
        <p className="text-[11px] text-rose-400">
          Last error: {order.last_email_error}
        </p>
      )}
      {feedback && <p className="text-[11px] text-[#00E5FF]">{feedback}</p>}
    </div>
  );
}
