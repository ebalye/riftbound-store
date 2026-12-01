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
      <h2 className="font-display text-lg font-semibold text-white">Contact</h2>
      <input
        type="email"
        required
        placeholder="Email"
        value={email}
        onChange={(e) => onEmailChange(e.target.value)}
        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white focus:outline-none"
      />
      <label className="flex items-center gap-2 text-xs text-zinc-400">
        <input
          type="checkbox"
          checked={marketingOptIn}
          onChange={(e) => onMarketingOptInChange(e.target.checked)}
          className="h-4 w-4 accent-white"
        />
        Email me with order updates and new card drops
      </label>
    </section>
  );
}
