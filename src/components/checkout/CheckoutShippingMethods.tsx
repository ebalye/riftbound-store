import type { DeliveryMethod } from "@/types/store";
import { formatPhp } from "@/lib/format";

interface CheckoutShippingMethodsProps {
  value: DeliveryMethod;
  onChange: (method: DeliveryMethod) => void;
}

const METHODS: Array<{
  id: DeliveryMethod;
  title: string;
  subtitle: string;
  fee: number;
}> = [
  {
    id: "standard_shipping",
    title: "Standard Nationwide Courier (J&T / LBC)",
    subtitle: "2–5 business days with protective toploader packaging",
    fee: 120,
  },
  {
    id: "same_day_rider",
    title: "Metro Manila Same-Day Rider (Grab / Lalamove)",
    subtitle: "Buyer books rider once order is packed and ready",
    fee: 0,
  },
  {
    id: "local_pickup",
    title: "Local Meetup / Pickup",
    subtitle: "Coordinate pickup schedule after payment confirmation",
    fee: 0,
  },
];

export function CheckoutShippingMethods({
  value,
  onChange,
}: CheckoutShippingMethodsProps) {
  return (
    <div className="overflow-hidden rounded-md border border-slate-300 bg-white">
      {METHODS.map((method, idx) => {
        const selected = value === method.id;
        return (
          <label
            key={method.id}
            className={`flex cursor-pointer items-start justify-between gap-3 p-3.5 transition ${
              idx > 0 ? "border-t border-slate-200" : ""
            } ${selected ? "bg-blue-50/60" : "hover:bg-slate-50"}`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="deliveryMethod"
                checked={selected}
                onChange={() => onChange(method.id)}
                className="mt-1 h-4 w-4 accent-blue-600"
              />
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {method.title}
                </p>
                <p className="text-xs text-slate-500">{method.subtitle}</p>
              </div>
            </div>
            <span className="text-sm font-semibold text-slate-900">
              {method.fee > 0 ? formatPhp(method.fee) : "Free"}
            </span>
          </label>
        );
      })}
    </div>
  );
}
