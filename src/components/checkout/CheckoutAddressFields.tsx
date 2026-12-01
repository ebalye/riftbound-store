import type { ShippingAddress } from "@/types/store";

interface CheckoutAddressFieldsProps {
  value: ShippingAddress;
  onChange: (next: ShippingAddress) => void;
  prefix?: string;
}

const PH_PROVINCES = [
  "Metro Manila",
  "Bulacan",
  "Cavite",
  "Laguna",
  "Rizal",
  "Pampanga",
  "Cebu",
  "Davao del Sur",
  "Iloilo",
  "Batangas",
  "Other",
];

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none";

export function CheckoutAddressFields({
  value,
  onChange,
  prefix = "shipping",
}: CheckoutAddressFieldsProps) {
  const update = (field: keyof ShippingAddress, val: string) =>
    onChange({ ...value, [field]: val });

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs text-slate-500">
          Country/Region
        </label>
        <input
          type="text"
          readOnly
          value={value.country}
          className={`${inputClass} bg-slate-50 text-slate-600`}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          name={`${prefix}-firstName`}
          placeholder="First name"
          value={value.firstName}
          onChange={(e) => update("firstName", e.target.value)}
          className={inputClass}
        />
        <input
          type="text"
          required
          name={`${prefix}-lastName`}
          placeholder="Last name"
          value={value.lastName}
          onChange={(e) => update("lastName", e.target.value)}
          className={inputClass}
        />
      </div>

      <input
        type="text"
        required
        name={`${prefix}-address1`}
        placeholder="Street address, house/unit no."
        value={value.address1}
        onChange={(e) => update("address1", e.target.value)}
        className={inputClass}
      />

      <input
        type="text"
        name={`${prefix}-address2`}
        placeholder="Barangay, apartment, suite, etc. (optional)"
        value={value.address2}
        onChange={(e) => update("address2", e.target.value)}
        className={inputClass}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          type="text"
          required
          name={`${prefix}-city`}
          placeholder="City"
          value={value.city}
          onChange={(e) => update("city", e.target.value)}
          className={inputClass}
        />
        <select
          value={value.province}
          onChange={(e) => update("province", e.target.value)}
          className={inputClass}
        >
          {PH_PROVINCES.map((prov) => (
            <option key={prov} value={prov}>
              {prov}
            </option>
          ))}
        </select>
        <input
          type="text"
          required
          name={`${prefix}-postalCode`}
          placeholder="Postal code"
          value={value.postalCode}
          onChange={(e) => update("postalCode", e.target.value)}
          className={inputClass}
        />
      </div>

      <input
        type="tel"
        required
        name={`${prefix}-phone`}
        placeholder="Mobile phone (+63 9XX XXX XXXX)"
        value={value.phone}
        onChange={(e) => update("phone", e.target.value)}
        className={inputClass}
      />
    </div>
  );
}
