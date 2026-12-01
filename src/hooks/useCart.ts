import { useMemo, useSyncExternalStore } from "react";
import {
  addToCart,
  clearCart,
  computeCartTotals,
  getCartSnapshot,
  removeFromCart,
  subscribeCart,
  updateCartQuantity,
} from "@/lib/cart/cart-store";

export function useCart() {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot);
  const { totalItems, subtotalPhp } = useMemo(
    () => computeCartTotals(items),
    [items],
  );

  return {
    items,
    totalItems,
    subtotalPhp,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  };
}
