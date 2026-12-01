import { useRef } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useDrawerSlide } from "@/hooks/useGsapAnimations";
import { formatPhp } from "@/lib/format";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, subtotalPhp, updateCartQuantity, removeFromCart } = useCart();
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);

  useDrawerSlide(drawerRef, backdropRef, open);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        ref={backdropRef}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />
      <aside
        ref={drawerRef}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#1E2235] bg-[#0B0D14] text-slate-100 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1E2235] bg-[#131624] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#00E5FF]" />
            <h2 className="font-display text-base font-semibold">Your Cart</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Your cart is empty. Add cards from the Storefront or Catalog.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.listingId}
                className="flex gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3"
              >
                <img
                  src={item.imageUrl ?? "/placeholder-card.png"}
                  alt={item.cardName}
                  className="h-20 w-14 rounded-md object-cover bg-slate-800"
                />
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-white">
                        {item.cardName}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.condition} · {item.finish}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.listingId)}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-950">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.listingId, item.quantity - 1)
                        }
                        className="px-2 py-1 text-slate-300 hover:text-white"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.listingId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stockQuantity}
                        className="px-2 py-1 text-slate-300 hover:text-white disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#F5B841]">
                      {formatPhp(item.unitPricePhp * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#1E2235] bg-[#131624] p-5">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="font-mono text-xs text-slate-400 uppercase">Subtotal</span>
              <span className="font-mono text-lg font-bold text-[#F5B841]">
                {formatPhp(subtotalPhp)}
              </span>
            </div>
            <Link
              to="/checkout"
              onClick={onClose}
              className="font-mono flex w-full items-center justify-center rounded-lg bg-[#00E5FF] px-4 py-3 text-sm font-bold text-[#0B0D14] transition hover:brightness-110"
            >
              Check out
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
