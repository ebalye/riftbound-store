import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import {
  checkoutPayloadSchema,
  computeShippingFee,
} from "../_shared/checkout-schema.ts";
import { createXenditInvoice } from "../_shared/xendit.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const parsed = checkoutPayloadSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ error: parsed.error.flatten() }, 400);
    }
    const payload = parsed.data;
    const xenditEnabled =
      (Deno.env.get("FEATURE_XENDIT_ENABLED") ?? "false").trim().toLowerCase() ===
        "true" && Boolean(Deno.env.get("XENDIT_SECRET_KEY"));
    if (payload.paymentMethod === "xendit" && !xenditEnabled) {
      return jsonResponse(
        {
          error:
            "Xendit checkout is currently unavailable. Please select Bank Transfer.",
        },
        503,
      );
    }

    let shippingFeePhp = computeShippingFee(payload.deliveryMethod);
    let meetupLocationName = payload.meetupLocationName ?? null;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    if (payload.deliveryMethod === "local_pickup" && payload.meetupLocationId) {
      const { data: meetup } = await supabase
        .from("meetup_locations")
        .select("name, address, fee_php")
        .eq("id", payload.meetupLocationId)
        .eq("is_active", true)
        .maybeSingle();
      if (meetup) {
        shippingFeePhp = Number(meetup.fee_php) || 0;
        meetupLocationName = `${meetup.name} (${meetup.address})`;
      }
    }

    const { data: rpcRows, error: rpcError } = await supabase.rpc(
      "create_order_and_reserve_stock",
      {
        p_order: {
          customer_email: payload.customerEmail,
          customer_phone: payload.shippingAddress.phone,
          marketing_opt_in: payload.marketingOptIn,
          delivery_method: payload.deliveryMethod,
          shipping_address: payload.shippingAddress,
          billing_address: payload.billingAddress,
          shipping_fee_php: shippingFeePhp,
          customer_note: payload.customerNote,
        },
        p_items: payload.items.map((item) => ({
          listing_id: item.listingId,
          quantity: item.quantity,
        })),
      },
    );

    if (rpcError || !rpcRows?.[0]) {
      return jsonResponse(
        { error: rpcError?.message ?? "Failed to reserve stock" },
        409,
      );
    }

    const created = rpcRows[0] as {
      order_id: string;
      order_number: string;
      total_php: number;
    };

    if (payload.paymentMethod === "bank_transfer") {
      await supabase
        .from("orders")
        .update({
          payment_method: "bank_transfer",
          payment_status: "pending",
          payment_channel: "BANK_TRANSFER",
          payment_proof_url: payload.paymentProofUrl ?? null,
          bank_reference: payload.bankReference || null,
          meetup_location_name: meetupLocationName,
        })
        .eq("id", created.order_id);

      return jsonResponse({
        orderNumber: created.order_number,
        paymentMethod: "bank_transfer",
      });
    }

    const { data: orderItems } = await supabase
      .from("order_items")
      .select("card_name, condition, finish, quantity, unit_price_php")
      .eq("order_id", created.order_id);

    try {
      const invoice = await createXenditInvoice({
        orderNumber: created.order_number,
        totalPhp: Number(created.total_php),
        shippingFeePhp,
        customerEmail: payload.customerEmail,
        firstName: payload.shippingAddress.firstName,
        lastName: payload.shippingAddress.lastName,
        phone: payload.shippingAddress.phone,
        items: (orderItems ?? []).map((item) => ({
          name: `${item.card_name} (${item.condition} - ${item.finish})`,
          quantity: item.quantity,
          price: Number(item.unit_price_php),
        })),
      });

      await supabase
        .from("orders")
        .update({
          xendit_invoice_id: invoice.id,
          xendit_invoice_url: invoice.invoice_url,
        })
        .eq("id", created.order_id);

      return jsonResponse({
        orderNumber: created.order_number,
        invoiceUrl: invoice.invoice_url,
      });
    } catch (xenditErr) {
      await supabase.rpc("restore_order_stock", {
        p_order_id: created.order_id,
      });
      await supabase
        .from("orders")
        .update({ payment_status: "expired", fulfillment_status: "cancelled" })
        .eq("id", created.order_id);
      throw xenditErr;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    return jsonResponse({ error: message }, 500);
  }
});
