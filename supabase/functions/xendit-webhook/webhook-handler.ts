export interface XenditWebhookPayload {
  id: string;
  external_id: string;
  status: string;
  payment_channel?: string;
  paid_at?: string;
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export type WebhookAction =
  | { type: "mark_paid"; orderNumber: string; channel: string; paidAt: string }
  | { type: "mark_expired"; orderNumber: string }
  | { type: "ignore" };

export function resolveWebhookAction(
  payload: XenditWebhookPayload,
): WebhookAction {
  const status = payload.status.toUpperCase();
  if (status === "PAID" || status === "SETTLED") {
    return {
      type: "mark_paid",
      orderNumber: payload.external_id,
      channel: payload.payment_channel ?? "XENDIT",
      paidAt: payload.paid_at ?? new Date().toISOString(),
    };
  }
  if (status === "EXPIRED") {
    return { type: "mark_expired", orderNumber: payload.external_id };
  }
  return { type: "ignore" };
}
