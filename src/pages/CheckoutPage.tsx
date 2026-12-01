import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { FEATURES } from "@/lib/features";
import { createCheckoutSession } from "@/services/orders";
import { fetchActiveMeetupLocations } from "@/services/meetup-locations";
import type {
  DeliveryMethod,
  MeetupLocation,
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
  const [meetupLocations, setMeetupLocations] = useState<MeetupLocation[]>([]);
  const [selectedMeetupId, setSelectedMeetupId] = useState("");

  useEffect(() => {
    void fetchActiveMeetupLocations().then((locs) => {
      setMeetupLocations(locs);
      if (locs[0]) setSelectedMeetupId(locs[0].id);
    });
  }, []);

  const selectedMeetup = meetupLocations.find((m) => m.id === selectedMeetupId);
  const shippingFeePhp =
    deliveryMethod === "standard_shipping"
      ? 120
      : deliveryMethod === "local_pickup"
        ? Number(selectedMeetup?.fee_php ?? 0)
        : 0;

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 text-zinc-100">
        <p className="font-display text-lg font-semibold text-white">Your cart is empty</p>
        <Link to="/" className="mt-3 text-sm font-medium text-zinc-400 underline hover:text-white">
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
        meetupLocationId:
          deliveryMethod === "local_pickup" && selectedMeetup
            ? selectedMeetup.id
            : undefined,
        meetupLocationName:
          deliveryMethod === "local_pickup" && selectedMeetup
            ? `${selectedMeetup.name} (${selectedMeetup.address})`
            : undefined,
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
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <header className="border-b border-zinc-900 bg-black/95 px-4 py-4">
        <div className="mx-auto flex max-w-[1220px] items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-1.5">
              <img src="/logo.png" alt="Karl Evalle" className="h-full w-full object-contain" />
            </div>
            <span className="font-display text-sm font-bold tracking-tight text-white">
              Karl Evalle · Checkout
            </span>
          </Link>
          <Link to="/" className="text-xs font-medium text-zinc-400 transition hover:text-white">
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

      <div className="mx-auto grid max-w-[1220px] lg:grid-cols-[1fr_420px]">
        <form onSubmit={handleSubmit} className="space-y-7 px-4 py-8 sm:px-8">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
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
            <h2 className="font-display text-lg font-semibold text-white">Delivery</h2>
            <CheckoutAddressFields value={shipping} onChange={setShipping} />
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-white">Shipping method</h2>
            <CheckoutShippingMethods
              value={deliveryMethod}
              onChange={setDeliveryMethod}
              meetupLocations={meetupLocations}
              selectedMeetupId={selectedMeetupId}
              onSelectMeetup={setSelectedMeetupId}
            />
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-white">Payment</h2>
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
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
            {submitting
              ? "Processing order..."
              : paymentMethod === "bank_transfer"
                ? "Place order (Pending Verification)"
                : "Pay now"}
          </button>
        </form>

        <aside className="hidden border-l border-zinc-900 bg-[#0A0A0B] px-8 py-8 lg:block">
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
