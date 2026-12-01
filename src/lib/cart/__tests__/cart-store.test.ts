import { beforeEach, describe, expect, it } from "bun:test";
import {
  addToCart,
  clearCart,
  computeCartTotals,
  updateCartQuantity,
} from "../cart-store";

describe("cart-store", () => {
  beforeEach(() => {
    clearCart();
  });

  it("clamps added quantity to stockQuantity and computes PHP subtotal", () => {
    addToCart(
      {
        listingId: "l1",
        cardSlug: "annie-fiery",
        cardName: "Annie, Fiery",
        publicCode: "OGS-001",
        imageUrl: null,
        condition: "Near Mint",
        finish: "Foil",
        unitPricePhp: 250,
        stockQuantity: 2,
      },
      5,
    );

    const items = updateCartQuantity("l1", 10);
    expect(items[0]?.quantity).toBe(2);
    expect(computeCartTotals(items)).toEqual({
      totalItems: 2,
      subtotalPhp: 500,
    });
  });
});
