import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { getXenditInvoice } from "../_shared/xendit.ts";
import {
  sendOrderConfirmedEmail,
  type OrderEmailPayload,
} from "../_shared/resend.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const orderNumber = url.searchParams.get("order");
    if (!orderNumber) {
      return jsonResponse({ error: "Missing order parameter" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { data: order, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("order_number", orderNumber)
      .single();

    if (error || !order) {
      return jsonResponse({ error: "Order not found" }, 404);
    }

    if (
      order.payment_method === "xendit" &&
      order.payment_status === "awaiting_payment" &&
      order.xendit_invoice_id
    ) {
      const invoice = await getXenditInvoice(order.xendit_invoice_id);
      if (invoice.status === "PAID" || invoice.status === "SETTLED") {
        const paidAt = invoice.paid_at ?? new Date().toISOString();
        await supabase
          .from("orders")
          .update({
            payment_status: "paid",
            payment_channel: invoice.payment_channel ?? "XENDIT",
            paid_at: paidAt,
          })
          .eq("id", order.id);
        order.payment_status = "paid";
        order.payment_channel = invoice.payment_channel ?? "XENDIT";
        order.paid_at = paidAt;
        const emailRes = await sendOrderConfirmedEmail(
          order as OrderEmailPayload,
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
          .eq("id", order.id);
      }
    }

    return jsonResponse({ order });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification failed";
    return jsonResponse({ error: message }, 500);
  }
});
