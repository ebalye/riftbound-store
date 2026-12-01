import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import {
  sendOrderConfirmedEmail,
  type OrderEmailPayload,
} from "../_shared/resend.ts";
import {
  resolveWebhookAction,
  timingSafeEqual,
  type XenditWebhookPayload,
} from "./webhook-handler.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const expectedToken = Deno.env.get("XENDIT_CALLBACK_TOKEN") ?? "";
  const receivedToken = req.headers.get("x-callback-token") ?? "";
  if (!expectedToken || !timingSafeEqual(receivedToken, expectedToken)) {
    return jsonResponse({ error: "Invalid callback token" }, 401);
  }

  const payload = (await req.json()) as XenditWebhookPayload;
  const action = resolveWebhookAction(payload);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  if (action.type === "mark_paid") {
    const { data: paidOrder } = await supabase
      .from("orders")
      .update({
        payment_status: "paid",
        payment_channel: action.channel,
        paid_at: action.paidAt,
      })
      .eq("order_number", action.orderNumber)
      .neq("payment_status", "paid")
      .select("*, order_items(*)")
      .maybeSingle();

    if (paidOrder) {
      const emailRes = await sendOrderConfirmedEmail(
        paidOrder as OrderEmailPayload,
      ).catch((e: unknown) => ({
        sent: false,
        id: undefined,
        reason: e instanceof Error ? e.message : "Email send failed",
      }));
      await supabase
        .from("orders")
        .update(
          emailRes.sent
            ? {
                confirmed_email_sent_at: new Date().toISOString(),
                confirmed_email_id: emailRes.id ?? null,
                last_email_error: null,
              }
            : { last_email_error: emailRes.reason ?? "Email not sent" },
        )
        .eq("id", paidOrder.id);
    }
  } else if (action.type === "mark_expired") {
    const { data: order } = await supabase
      .from("orders")
      .select("id")
      .eq("order_number", action.orderNumber)
      .single();

    if (order) {
      await supabase.rpc("restore_order_stock", { p_order_id: order.id });
      await supabase
        .from("orders")
        .update({
          payment_status: "expired",
          fulfillment_status: "cancelled",
        })
        .eq("id", order.id);
    }
  }

  return jsonResponse({ received: true });
});
