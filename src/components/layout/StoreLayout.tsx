import { useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { StoreNavbar } from "@/components/layout/StoreNavbar";
import { FloatingCartButton } from "@/components/cart/FloatingCartButton";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { usePageFadeIn } from "@/hooks/useGsapAnimations";

export function StoreLayout({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);

  usePageFadeIn(mainRef, pathname);

  return (
    <div className="min-h-screen bg-[#0B0D14] text-slate-100">
      <StoreNavbar />
      <main ref={mainRef}>{children}</main>
      <FloatingCartButton onOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
