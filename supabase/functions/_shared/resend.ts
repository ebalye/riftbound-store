import { getCourierTrackingUrl } from "./tracking.ts";

export interface OrderEmailItem {
  card_name: string;
  condition: string;
  finish: string;
  quantity: number;
  line_total_php: number;
}

export interface OrderEmailPayload {
  order_number: string;
  customer_email: string;
  total_php: number;
  shipping_fee_php: number;
  payment_channel: string | null;
  courier?: string | null;
  tracking_number?: string | null;
  shipping_address: {
    firstName?: string;
    lastName?: string;
    address1?: string;
    city?: string;
    province?: string;
  };
  order_items?: OrderEmailItem[];
}

function formatPhp(amount: number): string {
  return `₱${Number(amount).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

async function postResendEmail(
  to: string,
  subject: string,
  html: string,
): Promise<{ sent: boolean; id?: string; reason?: string }> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) return { sent: false, reason: "RESEND_API_KEY not configured" };

  const fromEmail =
    Deno.env.get("RESEND_FROM_EMAIL") ??
    "Riftbound Arcane Exchange <onboarding@resend.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: fromEmail, to: [to], subject, html }),
  });

  if (!res.ok) {
    throw new Error(`Resend error (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as { id: string };
  return { sent: true, id: data.id };
}

export async function sendOrderConfirmedEmail(order: OrderEmailPayload) {
  const firstName = order.shipping_address?.firstName ?? "Duelist";
  const itemsHtml = (order.order_items ?? [])
    .map(
      (i) =>
        `<li><strong>${i.card_name}</strong> (${i.condition} · ${i.finish}) × ${i.quantity} — ${formatPhp(i.line_total_php)}</li>`,
    )
    .join("");

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0B0D14;">
      <h2 style="margin-bottom: 4px;">Order Confirmed — ${order.order_number}</h2>
      <p style="color: #475569; margin-top: 0;">Hi ${firstName}, your payment has been verified and your order is confirmed!</p>
      <ul style="padding-left: 18px; line-height: 1.7;">${itemsHtml}</ul>
      <p><strong>Total Paid:</strong> ${formatPhp(order.total_php)}</p>
      <p style="color: #64748b; font-size: 13px;">We will notify you once your cards are packed and shipped.</p>
    </div>
  `;
  return postResendEmail(
    order.customer_email,
    `Order Confirmed: ${order.order_number} — Riftbound Arcane Exchange`,
    html,
  );
}

export async function sendOrderShippedEmail(order: OrderEmailPayload) {
  const firstName = order.shipping_address?.firstName ?? "Duelist";
  const courier = order.courier ?? "LBC";
  const trackingNumber = order.tracking_number ?? "";
  const trackUrl = getCourierTrackingUrl(courier, trackingNumber);
  const itemsHtml = (order.order_items ?? [])
    .map(
      (i) =>
        `<li><strong>${i.card_name}</strong> (${i.condition} · ${i.finish}) × ${i.quantity}</li>`,
    )
    .join("");

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0B0D14;">
      <h2 style="margin-bottom: 4px;">Your Order Has Shipped — ${order.order_number}</h2>
      <p style="color: #475569; margin-top: 0;">Hi ${firstName}, your Riftbound cards are on the way via <strong>${courier}</strong>!</p>
      <p style="margin: 16px 0;"><strong>Tracking Number:</strong> <code style="background:#f1f5f9;padding:4px 8px;border-radius:4px;">${trackingNumber}</code></p>
      <p style="margin: 20px 0;">
        <a href="${trackUrl}" style="display:inline-block;background:#00E5FF;color:#0B0D14;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:8px;">
          Track Here (${courier})
        </a>
      </p>
      <ul style="padding-left: 18px; line-height: 1.7;">${itemsHtml}</ul>
    </div>
  `;
  return postResendEmail(
    order.customer_email,
    `Order Shipped: ${order.order_number} — Track with ${courier}`,
    html,
  );
}
