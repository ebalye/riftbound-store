import { RUNE_DOMAINS } from "../../types/catalog";
import type { DeckState } from "@/types/deck";

export function formatDeckAsText(deck: DeckState): string {
  const lines: string[] = [];
  if (deck.legend) {
    lines.push("Legend:");
    lines.push(`1 ${deck.legend.name}`);
    lines.push("");
  }
  if (deck.chosenChampion) {
    lines.push("Champion:");
    lines.push(`1 ${deck.chosenChampion.name}`);
    lines.push("");
  }
  const runeEntries = RUNE_DOMAINS.filter((d) => (deck.runes[d] ?? 0) > 0).map(
    (d) => `${deck.runes[d]} ${d.charAt(0).toUpperCase()}${d.slice(1)} Rune`,
  );
  if (runeEntries.length > 0) {
    lines.push("Runes:");
    lines.push(...runeEntries);
    lines.push("");
  }
  if (deck.battlefields.length > 0) {
    lines.push("Battlefields:");
    for (const bf of deck.battlefields) {
      lines.push(`1 ${bf.name}`);
    }
    lines.push("");
  }
  if (deck.mainboard.length > 0) {
    lines.push("MainDeck:");
    for (const entry of deck.mainboard) {
      lines.push(`${entry.quantity} ${entry.card.name}`);
    }
    lines.push("");
  }
  if (deck.sideboard.length > 0) {
    lines.push("Sideboard:");
    for (const entry of deck.sideboard) {
      lines.push(`${entry.quantity} ${entry.card.name}`);
    }
  }
  return lines.join("\n").trim();
}

export function formatRelativeTime(isoDate: string, nowMs = Date.now()): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return "recently";
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}
