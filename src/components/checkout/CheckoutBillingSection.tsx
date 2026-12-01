import type { ShippingAddress } from "@/types/store";
import { CheckoutAddressFields } from "@/components/checkout/CheckoutAddressFields";

interface CheckoutBillingSectionProps {
  sameBilling: boolean;
  onSameBillingChange: (same: boolean) => void;
  billing: ShippingAddress;
  onBillingChange: (addr: ShippingAddress) => void;
}

export function CheckoutBillingSection({
  sameBilling,
  onSameBillingChange,
  billing,
  onBillingChange,
}: CheckoutBillingSectionProps) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-lg font-semibold text-white">Billing address</h2>
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113]">
        <label className="flex cursor-pointer items-center gap-3 p-3.5 text-sm text-zinc-200">
          <input
            type="radio"
            checked={sameBilling}
            onChange={() => onSameBillingChange(true)}
            className="h-4 w-4 accent-white"
          />
          Same as shipping address
        </label>
        <label className="flex cursor-pointer items-center gap-3 border-t border-zinc-800 p-3.5 text-sm text-zinc-200">
          <input
            type="radio"
            checked={!sameBilling}
            onChange={() => onSameBillingChange(false)}
            className="h-4 w-4 accent-white"
          />
          Use a different billing address
        </label>
      </div>
      {!sameBilling && (
        <div className="pt-2">
          <CheckoutAddressFields
            value={billing}
            onChange={onBillingChange}
            prefix="billing"
          />
        </div>
      )}
    </section>
  );
}
