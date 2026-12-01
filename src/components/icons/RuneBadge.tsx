import type { RuneDomain } from "@/types/catalog";
import { RUNE_STYLES } from "@/lib/catalog/rune-styles";

function RuneSvg({ domain }: { domain: RuneDomain }) {
  const paths: Record<RuneDomain, string> = {
    fury: "M12 2L15 8L21 9L16 14L17 21L12 17L7 21L8 14L3 9L9 8Z",
    calm: "M12 3C7 8 5 12 5 15a7 7 0 0014 0c0-3-2-7-7-12z",
    mind: "M12 2a7 7 0 017 7c0 3-2 5-3 7v3H8v-3c-1-2-3-4-3-7a7 7 0 017-7z",
    body: "M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z",
    chaos: "M12 2l3 6 6-1-4 5 4 5-6-1-3 6-3-6-6 1 4-5-4-5 6 1z",
    order: "M12 2l9 10-9 10L3 12 12 2zm0 5l-4 5 4 5 4-5-4-5z",
  };
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden>
      <path d={paths[domain]} />
    </svg>
  );
}

export function RuneBadge({ domain }: { domain: string }) {
  const key = domain.toLowerCase() as RuneDomain;
  const style = RUNE_STYLES[key];
  if (!style) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${style.badgeClass}`}
    >
      <RuneSvg domain={key} />
      {style.label}
    </span>
  );
}
