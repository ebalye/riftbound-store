import type { DeckState } from "@/types/deck";
import type { CartItem, StoreListing } from "@/types/store";

export interface MissingDeckResult {
  itemsToAdd: Array<Omit<CartItem, "quantity"> & { quantity: number }>;
  totalPhp: number;
  totalCardsAdded: number;
  outOfStockNames: string[];
}

export function computeMissingDeckPurchases(
  deck: DeckState,
  listings: StoreListing[],
  ownedCounts: Map<string, number> = new Map(),
): MissingDeckResult {
  const needed = new Map<string, { name: string; qty: number }>();

  const addNeed = (slug: string, name: string, qty: number) => {
    const existing = needed.get(slug);
    needed.set(slug, { name, qty: (existing?.qty ?? 0) + qty });
  };

  if (deck.chosenChampion) {
    addNeed(deck.chosenChampion.slug, deck.chosenChampion.name, 1);
  }
  for (const e of deck.mainboard) addNeed(e.card.slug, e.card.name, e.quantity);
  for (const e of deck.sideboard) addNeed(e.card.slug, e.card.name, e.quantity);
  for (const bf of deck.battlefields) addNeed(bf.slug, bf.name, 1);

  const itemsToAdd: Array<Omit<CartItem, "quantity"> & { quantity: number }> = [];
  const outOfStockNames: string[] = [];
  let totalPhp = 0;
  let totalCardsAdded = 0;

  for (const [slug, req] of needed.entries()) {
    const owned = ownedCounts.get(slug) ?? 0;
    const remainingNeed = Math.max(0, req.qty - owned);
    if (remainingNeed === 0) continue;

    const availableListings = listings
      .filter((l) => l.card_slug === slug && l.stock_quantity > 0)
      .sort((a, b) => Number(a.price_php) - Number(b.price_php));

    if (availableListings.length === 0) {
      outOfStockNames.push(req.name);
      continue;
    }

    let left = remainingNeed;
    for (const listing of availableListings) {
      if (left <= 0) break;
      const take = Math.min(left, listing.stock_quantity);
      itemsToAdd.push({
        listingId: listing.id,
        cardSlug: listing.card_slug,
        cardName: listing.card_name,
        publicCode: listing.public_code,
        imageUrl: listing.image_url,
        condition: listing.condition,
        finish: listing.finish,
        unitPricePhp: Number(listing.price_php),
        stockQuantity: listing.stock_quantity,
        quantity: take,
      });
      totalPhp += Number(listing.price_php) * take;
      totalCardsAdded += take;
      left -= take;
    }

    if (left > 0) outOfStockNames.push(`${req.name} (${left} short)`);
  }

  return { itemsToAdd, totalPhp, totalCardsAdded, outOfStockNames };
}
