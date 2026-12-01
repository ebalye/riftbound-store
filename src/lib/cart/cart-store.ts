import { playSound } from "jiggicons";
import { Cart } from "jiggicons-react";
import type { CartItem } from "@/types/store";

const CART_STORAGE_KEY = "riftbound_cart_v1";
const listeners = new Set<() => void>();
let cartState: CartItem[] = readInitialCart();
let lastUpdatedAt = 0;

function readInitialCart(): CartItem[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function persistAndNotify(next: CartItem[]): void {
  cartState = next;
  lastUpdatedAt = Date.now();
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  listeners.forEach((listener) => listener());
}

export function subscribeCart(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCartSnapshot(): CartItem[] {
  return cartState;
}

export function getLastCartUpdate(): number {
  return lastUpdatedAt;
}

function playCartSound(): void {
  if (typeof window !== "undefined" && typeof AudioContext !== "undefined") {
    void playSound(Cart.icon, { overlap: true }).catch(() => {});
  }
}

export function addToCart(
  item: Omit<CartItem, "quantity">,
  qty = 1,
): CartItem[] {
  const existing = cartState.find((i) => i.listingId === item.listingId);
  if (existing) {
    const clamped = Math.min(
      item.stockQuantity,
      Math.max(1, existing.quantity + qty),
    );
    const next = cartState.map((i) =>
      i.listingId === item.listingId
        ? { ...i, stockQuantity: item.stockQuantity, quantity: clamped }
        : i,
    );
    persistAndNotify(next);
    if (clamped > existing.quantity) {
      playCartSound();
    }
    return next;
  }
  if (item.stockQuantity <= 0) return cartState;
  const clamped = Math.min(item.stockQuantity, Math.max(1, qty));
  const next = [...cartState, { ...item, quantity: clamped }];
  persistAndNotify(next);
  playCartSound();
  return next;
}

export function updateCartQuantity(
  listingId: string,
  quantity: number,
): CartItem[] {
  if (quantity <= 0) {
    return removeFromCart(listingId);
  }
  const next = cartState.map((item) =>
    item.listingId === listingId
      ? { ...item, quantity: Math.min(item.stockQuantity, quantity) }
      : item,
  );
  persistAndNotify(next);
  return next;
}

export function removeFromCart(listingId: string): CartItem[] {
  const next = cartState.filter((item) => item.listingId !== listingId);
  persistAndNotify(next);
  return next;
}

export function clearCart(): void {
  persistAndNotify([]);
}

export function computeCartTotals(items: CartItem[]): {
  totalItems: number;
  subtotalPhp: number;
} {
  return items.reduce(
    (acc, item) => ({
      totalItems: acc.totalItems + item.quantity,
      subtotalPhp: acc.subtotalPhp + item.unitPricePhp * item.quantity,
    }),
    { totalItems: 0, subtotalPhp: 0 },
  );
}
