import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import gsap from "gsap";
import { useCart } from "@/hooks/useCart";

interface FloatingCartButtonProps {
  onOpen: () => void;
}

export function FloatingCartButton({ onOpen }: FloatingCartButtonProps) {
  const { pathname } = useLocation();
  const { totalItems } = useCart();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const prevCount = useRef(totalItems);

  useEffect(() => {
    if (totalItems === prevCount.current) return;
    prevCount.current = totalItems;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (btnRef.current) {
      gsap.fromTo(
        btnRef.current,
        { scale: 1 },
        { scale: 1.14, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" },
      );
    }
    if (badgeRef.current) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 0.7 },
        { scale: 1, duration: 0.3, ease: "back.out(2.5)" },
      );
    }
  }, [totalItems]);

  if (pathname.startsWith("/checkout") || pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onOpen}
      aria-label="Open shopping cart"
      className="fixed right-6 bottom-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#00E5FF] text-[#0B0D14] shadow-xl shadow-[#00E5FF]/25 transition hover:scale-105 hover:brightness-110 active:scale-95"
    >
      <ShoppingBag className="h-6 w-6" />
      {totalItems > 0 && (
        <span
          ref={badgeRef}
          className="font-mono absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#0B0D14] bg-[#F5B841] px-1.5 text-xs font-bold text-[#0B0D14]"
        >
          {totalItems}
        </span>
      )}
    </button>
  );
}
