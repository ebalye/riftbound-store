interface RiftboundGlyphProps {
  name: string;
}

const RUNE_COLORS: Record<string, { bg: string; fg: string; label: string }> = {
  fury: { bg: "#dc2626", fg: "#fef2f2", label: "Fury Rune" },
  calm: { bg: "#059669", fg: "#ecfdf5", label: "Calm Rune" },
  mind: { bg: "#2563eb", fg: "#eff6ff", label: "Mind Rune" },
  body: { bg: "#ea580c", fg: "#fff7ed", label: "Body Rune" },
  chaos: { bg: "#9333ea", fg: "#faf5ff", label: "Chaos Rune" },
  order: { bg: "#ca8a04", fg: "#fefce8", label: "Order Rune" },
  rainbow: { bg: "conic-gradient(#ef4444,#f97316,#eab308,#10b981,#3b82f6,#a855f7,#ef4444)", fg: "#ffffff", label: "Any Rune" },
};

export function RiftboundGlyph({ name }: RiftboundGlyphProps) {
  const energyMatch = /^energy_(\d+)$/.exec(name);
  if (energyMatch) {
    const amount = energyMatch[1];
    return (
      <span
        title={`${amount} Energy`}
        aria-label={`${amount} Energy`}
        className="font-mono mx-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full border border-slate-300/80 bg-[#0B0D14] px-1 align-middle text-[9px] leading-none font-bold text-white"
      >
        {amount}
      </span>
    );
  }

  if (name === "might") {
    return (
      <span
        title="Might"
        aria-label="Might"
        className="mx-0.5 inline-flex h-4 w-4 items-center justify-center rounded-sm bg-[#F5B841]/15 align-middle text-[#F5B841]"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
          <path d="M8 1.2 13.5 3.4v4.2c0 3.3-2.3 5.9-5.5 7.2C4.8 13.5 2.5 10.9 2.5 7.6V3.4L8 1.2Zm0 2.3L5.4 8h2l-.7 3.6L10.6 7h-2L8 3.5Z" />
        </svg>
      </span>
    );
  }

  if (name === "exhaust") {
    return (
      <span
        title="Exhaust"
        aria-label="Exhaust"
        className="mx-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-500/70 bg-[#131624] align-middle text-[#00E5FF]"
      >
        <svg viewBox="0 0 16 16" className="h-3 w-3 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.5 11.5a4.5 4.5 0 1 1 6.7-5.8" />
          <path d="M11.5 2.8v3.1H8.4" />
        </svg>
      </span>
    );
  }

  const runeMatch = /^rune_(\w+)$/.exec(name);
  if (runeMatch) {
    const domain = runeMatch[1] ?? "";
    const tone = RUNE_COLORS[domain];
    if (tone) {
      return (
        <span
          title={tone.label}
          aria-label={tone.label}
          style={{ background: tone.bg, color: tone.fg }}
          className="mx-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full border border-white/25 align-middle shadow-xs"
        >
          <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 fill-current" aria-hidden="true">
            <path d="M8 1.5 12.8 8 8 14.5 3.2 8 8 1.5Z" />
          </svg>
        </span>
      );
    }
  }

  return (
    <span className="font-mono mx-0.5 rounded bg-[#1E2235] px-1 text-[9px] text-slate-300">
      {name}
    </span>
  );
}
