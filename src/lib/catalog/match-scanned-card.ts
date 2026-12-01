import type { CatalogCard } from "@/types/catalog";

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractCandidateCodes(rawText: string): string[] {
  const matches = rawText.toUpperCase().match(/[A-Z]{2,4}[-\s]?\d{2,3}/g) ?? [];
  return matches.map((m) => m.replace(/\s+/g, "-"));
}

export function matchScannedTextToCards(
  ocrText: string,
  cards: CatalogCard[],
  limit = 5,
): CatalogCard[] {
  const clean = normalize(ocrText);
  if (!clean) return [];

  const codes = extractCandidateCodes(ocrText);
  const words = clean.split(" ").filter((w) => w.length >= 3);

  const scored: Array<{ card: CatalogCard; score: number }> = [];

  for (const card of cards) {
    let score = 0;
    const cardCode = card.shortCode.toUpperCase();
    const pubCode = card.publicCode.toUpperCase();

    for (const code of codes) {
      if (cardCode === code || pubCode.startsWith(code)) {
        score += 100;
      }
    }

    const cardName = normalize(card.name);
    if (clean.includes(cardName)) {
      score += 60 + cardName.length;
    } else {
      const nameTokens = cardName.split(" ").filter((t) => t.length >= 3);
      let tokenHits = 0;
      for (const token of nameTokens) {
        if (words.includes(token)) tokenHits += 1;
      }
      if (nameTokens.length > 0 && tokenHits > 0) {
        score += (tokenHits / nameTokens.length) * 40;
      }
    }

    if (score >= 20) {
      scored.push({ card, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.card.name.localeCompare(b.card.name))
    .slice(0, limit)
    .map((s) => s.card);
}
