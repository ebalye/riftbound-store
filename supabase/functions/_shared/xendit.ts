export interface XenditInvoiceItem {
  name: string;
  quantity: number;
  price: number;
}

export interface CreateInvoiceParams {
  orderNumber: string;
  totalPhp: number;
  shippingFeePhp: number;
  customerEmail: string;
  firstName: string;
  lastName: string;
  phone: string;
  items: XenditInvoiceItem[];
}

export interface XenditInvoiceResponse {
  id: string;
  external_id: string;
  invoice_url: string;
  status: string;
  payment_channel?: string;
  paid_at?: string;
}

function getAuthHeader(): string {
  const secretKey = Deno.env.get("XENDIT_SECRET_KEY") ?? "";
  return `Basic ${btoa(`${secretKey}:`)}`;
}

export async function createXenditInvoice(
  params: CreateInvoiceParams,
): Promise<XenditInvoiceResponse> {
  const appUrl = Deno.env.get("APP_URL") ?? "http://localhost:5173";
  const res = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: {
      Authorization: getAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      external_id: params.orderNumber,
      amount: params.totalPhp,
      currency: "PHP",
      payer_email: params.customerEmail,
      description: `Riftbound Order ${params.orderNumber}`,
      customer: {
        given_names: params.firstName,
        surname: params.lastName,
        email: params.customerEmail,
        mobile_number: params.phone,
      },
      items: params.items.map((item) => ({
        ...item,
        category: "Trading Cards",
      })),
      fees:
        params.shippingFeePhp > 0
          ? [{ type: "Shipping", value: params.shippingFeePhp }]
          : undefined,
      success_redirect_url: `${appUrl}/checkout/success?order=${params.orderNumber}`,
      failure_redirect_url: `${appUrl}/checkout/failed?order=${params.orderNumber}`,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Xendit invoice creation failed (${res.status}): ${text}`);
  }
  return (await res.json()) as XenditInvoiceResponse;
}

export async function getXenditInvoice(
  invoiceId: string,
): Promise<XenditInvoiceResponse> {
  const res = await fetch(`https://api.xendit.co/v2/invoices/${invoiceId}`, {
    headers: { Authorization: getAuthHeader() },
  });
  if (!res.ok) {
    throw new Error(`Xendit invoice fetch failed (${res.status})`);
  }
  return (await res.json()) as XenditInvoiceResponse;
}
