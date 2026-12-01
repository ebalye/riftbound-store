import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { sendOrderConfirmedEmail, type OrderEmailPayload } from "../_shared/resend.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? serviceKey;
  const adminClient = createClient(supabaseUrl, serviceKey);
  let targetOrderId = "";

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await userClient.auth.getUser();
    const userId = userData.user?.id;

    const { data: profile } = userId
      ? await adminClient
          .from("profiles")
          .select("permission_role")
          .eq("id", userId)
          .maybeSingle()
      : { data: null };

    if (!userId || profile?.permission_role !== "admin") {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    const { orderId } = (await req.json()) as { orderId?: string };
    if (!orderId) return jsonResponse({ error: "Missing orderId" }, 400);
    targetOrderId = orderId;

    const { data: order, error } = await adminClient
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", orderId)
      .single();

    if (error || !order) {
      return jsonResponse({ error: "Order not found" }, 404);
    }

    const result = await sendOrderConfirmedEmail(order as OrderEmailPayload);
    await adminClient
      .from("orders")
      .update(
        result.sent
          ? {
              confirmed_email_sent_at: new Date().toISOString(),
              confirmed_email_id: result.id ?? null,
              last_email_error: null,
            }
          : { last_email_error: result.reason ?? "Email not sent" },
      )
      .eq("id", orderId);

    return jsonResponse(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Email send failed";
    if (targetOrderId) {
      await adminClient
        .from("orders")
        .update({ last_email_error: message })
        .eq("id", targetOrderId);
    }
    return jsonResponse({ error: message }, 500);
  }
});
