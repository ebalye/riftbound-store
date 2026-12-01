import type { ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Boxes, LogOut, Package, Store } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { EnvBadge } from "@/components/ui/EnvBadge";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/dashboard/login");
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
      isActive
        ? "bg-white text-black font-semibold"
        : "text-zinc-400 hover:text-white"
    }`;

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-900 bg-black/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <Link to="/dashboard" className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-1.5">
                  <img src="/logo.png" alt="Karl Evalle" className="h-full w-full object-contain" />
                </div>
                <span className="font-display text-sm font-bold tracking-tight text-white">
                  Seller Admin
                </span>
              </Link>
              <EnvBadge />
            </div>
            <nav className="flex items-center gap-1">
              <NavLink to="/dashboard" end className={navClass}>
                <span className="inline-flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  Orders
                </span>
              </NavLink>
              <NavLink to="/dashboard/inventory" className={navClass}>
                <span className="inline-flex items-center gap-1.5">
                  <Boxes className="h-3.5 w-3.5" />
                  Inventory &amp; Meetups
                </span>
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white"
            >
              <Store className="h-3.5 w-3.5" />
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1220px] px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
