interface CheckoutContactSectionProps {
  email: string;
  onEmailChange: (val: string) => void;
  marketingOptIn: boolean;
  onMarketingOptInChange: (val: boolean) => void;
}

export function CheckoutContactSection({
  email,
  onEmailChange,
  marketingOptIn,
  onMarketingOptInChange,
}: CheckoutContactSectionProps) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Contact</h2>
      <input
        type="email"
        required
        placeholder="Email"
        value={email}
        onChange={(e) => onEmailChange(e.target.value)}
        className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
      />
      <label className="flex items-center gap-2 text-xs text-slate-600">
        <input
          type="checkbox"
          checked={marketingOptIn}
          onChange={(e) => onMarketingOptInChange(e.target.checked)}
          className="h-4 w-4 accent-blue-600"
        />
        Email me with order updates and new card drops
      </label>
    </section>
  );
}
