import { supabase, supabaseKey } from "@/lib/supabase/client";
import type {
  DeliveryMethod,
  Order,
  PaymentMethod,
  ShippingAddress,
} from "@/types/store";

export interface CheckoutRequestPayload {
  customerEmail: string;
  marketingOptIn: boolean;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentProofUrl?: string;
  bankReference?: string;
  meetupLocationId?: string;
  meetupLocationName?: string;
  shippingAddress: ShippingAddress;
  billingAddress: ShippingAddress;
  customerNote: string;
  items: Array<{ listingId: string; quantity: number }>;
}

export async function createCheckoutSession(
  payload: CheckoutRequestPayload,
): Promise<{
  orderNumber: string;
  paymentMethod?: PaymentMethod;
  invoiceUrl?: string;
}> {
  const { data, error } = await supabase.functions.invoke("checkout", {
    body: payload,
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(String(data.error));
  return data as {
    orderNumber: string;
    paymentMethod?: PaymentMethod;
    invoiceUrl?: string;
  };
}

export async function verifyCheckoutOrder(
  orderNumber: string,
): Promise<Order> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL;
  const res = await fetch(
    `${baseUrl}/functions/v1/verify-checkout?order=${encodeURIComponent(orderNumber)}`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    },
  );
  const json = (await res.json()) as { order?: Order; error?: string };
  if (!res.ok || !json.order) {
    throw new Error(json.error ?? "Unable to verify order");
  }
  return json.order;
}

export async function fetchOrdersAdmin(): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Order[];
}

export async function fetchOrderByIdAdmin(orderId: string): Promise<Order> {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .single();
  if (error) throw new Error(error.message);
  return data as Order;
}

export async function resendOrderEmail(
  orderId: string,
  type: "confirmation" | "shipped",
): Promise<{ sent: boolean; id?: string; reason?: string }> {
  const fnName =
    type === "confirmation" ? "send-order-confirmation" : "send-order-shipped";
  const { data, error } = await supabase.functions.invoke(fnName, {
    body: { orderId },
  });
  if (error) {
    await supabase
      .from("orders")
      .update({ last_email_error: error.message })
      .eq("id", orderId);
    throw new Error(error.message);
  }
  if (data?.error) {
    await supabase
      .from("orders")
      .update({ last_email_error: String(data.error) })
      .eq("id", orderId);
    throw new Error(String(data.error));
  }

  const res = data as { sent: boolean; id?: string; reason?: string };
  if (res.sent) {
    const patch =
      type === "confirmation"
        ? {
            confirmed_email_sent_at: new Date().toISOString(),
            confirmed_email_id: res.id ?? null,
            last_email_error: null,
          }
        : {
            shipped_email_sent_at: new Date().toISOString(),
            shipped_email_id: res.id ?? null,
            last_email_error: null,
          };
    await supabase.from("orders").update(patch).eq("id", orderId);
  } else if (res.reason) {
    await supabase
      .from("orders")
      .update({ last_email_error: res.reason })
      .eq("id", orderId);
  }
  return res;
}

export async function updateOrderFulfillment(
  orderId: string,
  fulfillmentStatus: Order["fulfillment_status"],
  trackingNumber?: string,
  courier?: string,
): Promise<void> {
  if (fulfillmentStatus === "cancelled") {
    await supabase.rpc("restore_order_stock", { p_order_id: orderId });
  }
  const { error } = await supabase
    .from("orders")
    .update({
      fulfillment_status: fulfillmentStatus,
      ...(trackingNumber !== undefined ? { tracking_number: trackingNumber } : {}),
      ...(courier !== undefined ? { courier } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);
  if (error) throw new Error(error.message);

  if (fulfillmentStatus === "shipped" && trackingNumber) {
    await resendOrderEmail(orderId, "shipped").catch(() => undefined);
  }
}

export async function confirmBankTransferPayment(orderId: string): Promise<void> {
  const { error } = await supabase
    .from("orders")
    .update({
      payment_status: "paid",
      paid_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);
  if (error) throw new Error(error.message);

  await resendOrderEmail(orderId, "confirmation").catch(() => undefined);
}
