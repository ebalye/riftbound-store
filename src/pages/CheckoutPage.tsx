import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { FEATURES } from "@/lib/features";
import { createCheckoutSession } from "@/services/orders";
import type {
  DeliveryMethod,
  PaymentMethod,
  ShippingAddress,
} from "@/types/store";
import { CheckoutAddressFields } from "@/components/checkout/CheckoutAddressFields";
import { CheckoutShippingMethods } from "@/components/checkout/CheckoutShippingMethods";
import { CheckoutPaymentBox } from "@/components/checkout/CheckoutPaymentBox";
import { CheckoutOrderSummary } from "@/components/checkout/CheckoutOrderSummary";
import { CheckoutBillingSection } from "@/components/checkout/CheckoutBillingSection";
import { CheckoutContactSection } from "@/components/checkout/CheckoutContactSection";
import { CheckoutMobileSummary } from "@/components/checkout/CheckoutMobileSummary";

const EMPTY_ADDRESS: ShippingAddress = {
  firstName: "",
  lastName: "",
  address1: "",
  address2: "",
  city: "",
  province: "Metro Manila",
  postalCode: "",
  country: "Philippines",
  phone: "",
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotalPhp } = useCart();
  const [email, setEmail] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("standard_shipping");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    FEATURES.xenditCheckout ? "xendit" : "bank_transfer",
  );
  const [bankReference, setBankReference] = useState("");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [shipping, setShipping] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [sameBilling, setSameBilling] = useState(true);
  const [billing, setBilling] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [customerNote, setCustomerNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shippingFeePhp = deliveryMethod === "standard_shipping" ? 120 : 0;

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-slate-900">
        <p className="text-lg font-semibold">Your cart is empty</p>
        <Link to="/" className="mt-3 text-sm font-medium text-blue-600 underline">
          Return to storefront
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const effectivePaymentMethod: PaymentMethod = FEATURES.xenditCheckout
        ? paymentMethod
        : "bank_transfer";
      const res = await createCheckoutSession({
        customerEmail: email,
        marketingOptIn,
        deliveryMethod,
        paymentMethod: effectivePaymentMethod,
        paymentProofUrl: paymentProofUrl || undefined,
        bankReference,
        shippingAddress: shipping,
        billingAddress: sameBilling ? shipping : billing,
        customerNote,
        items: items.map((i) => ({
          listingId: i.listingId,
          quantity: i.quantity,
        })),
      });
      if (res.paymentMethod === "bank_transfer" || !res.invoiceUrl) {
        navigate(`/checkout/success?order=${res.orderNumber}`);
      } else {
        window.location.assign(res.invoiceUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200 px-4 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/" className="text-lg font-bold tracking-tight">
            Riftbound Vault
          </Link>
          <Link to="/" className="text-xs font-medium text-blue-600 hover:underline">
            Return to store
          </Link>
        </div>
      </header>

      <CheckoutMobileSummary
        items={items}
        subtotalPhp={subtotalPhp}
        shippingFeePhp={shippingFeePhp}
        customerNote={customerNote}
        onCustomerNoteChange={setCustomerNote}
      />

      <div className="mx-auto grid max-w-6xl lg:grid-cols-[1fr_440px]">
        <form onSubmit={handleSubmit} className="space-y-7 px-4 py-8 sm:px-8">
          {error && (
            <div className="rounded-md border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <CheckoutContactSection
            email={email}
            onEmailChange={setEmail}
            marketingOptIn={marketingOptIn}
            onMarketingOptInChange={setMarketingOptIn}
          />

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Delivery</h2>
            <CheckoutAddressFields value={shipping} onChange={setShipping} />
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Shipping method</h2>
            <CheckoutShippingMethods
              value={deliveryMethod}
              onChange={setDeliveryMethod}
            />
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Payment</h2>
            <CheckoutPaymentBox
              paymentMethod={paymentMethod}
              onPaymentMethodChange={setPaymentMethod}
              bankReference={bankReference}
              onBankReferenceChange={setBankReference}
              paymentProofUrl={paymentProofUrl}
              onPaymentProofUrlChange={setPaymentProofUrl}
            />
          </section>

          <CheckoutBillingSection
            sameBilling={sameBilling}
            onSameBillingChange={setSameBilling}
            billing={billing}
            onBillingChange={setBilling}
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-6 py-4 text-base font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
            {submitting
              ? "Processing order..."
              : paymentMethod === "bank_transfer"
                ? "Place order (Pending Verification)"
                : "Pay now"}
          </button>
        </form>

        <aside className="hidden border-l border-slate-200 bg-[#fafafa] px-8 py-8 lg:block">
          <div className="sticky top-8">
            <CheckoutOrderSummary
              items={items}
              subtotalPhp={subtotalPhp}
              shippingFeePhp={shippingFeePhp}
              customerNote={customerNote}
              onCustomerNoteChange={setCustomerNote}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
