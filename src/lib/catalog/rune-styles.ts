import type { RuneDomain } from "@/types/catalog";

export const RUNE_STYLES: Record<
  RuneDomain,
  { label: string; badgeClass: string; activeClass: string; color: string }
> = {
  fury: {
    label: "Fury",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    activeClass: "bg-rose-500 text-white border-rose-400",
    color: "#fb7185",
  },
  calm: {
    label: "Calm",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    activeClass: "bg-emerald-500 text-white border-emerald-400",
    color: "#34d399",
  },
  mind: {
    label: "Mind",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    activeClass: "bg-sky-500 text-white border-sky-400",
    color: "#38bdf8",
  },
  body: {
    label: "Body",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    activeClass: "bg-amber-500 text-slate-950 border-amber-400",
    color: "#fbbf24",
  },
  chaos: {
    label: "Chaos",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    activeClass: "bg-purple-500 text-white border-purple-400",
    color: "#c084fc",
  },
  order: {
    label: "Order",
    badgeClass: "bg-yellow-500/15 text-yellow-200 border-yellow-500/30",
    activeClass: "bg-yellow-400 text-slate-950 border-yellow-300",
    color: "#facc15",
  },
};
