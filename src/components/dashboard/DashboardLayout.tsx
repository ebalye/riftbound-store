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
    `font-mono flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
      isActive
        ? "bg-[#00E5FF]/15 text-[#00E5FF]"
        : "text-slate-300 hover:bg-[#1E2235] hover:text-white"
    }`;

  return (
    <div className="min-h-screen bg-[#0B0D14] text-slate-100">
      <header className="border-b border-[#1E2235] bg-[#131624]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <Link to="/dashboard" className="text-sm font-bold text-white">
                Riftbound Seller Admin
              </Link>
              <EnvBadge />
            </div>
            <nav className="flex items-center gap-1">
              <NavLink to="/dashboard" end className={navClass}>
                <Package className="h-4 w-4" />
                Orders
              </NavLink>
              <NavLink to="/dashboard/inventory" className={navClass}>
                <Boxes className="h-4 w-4" />
                Inventory
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-400"
            >
              <Store className="h-3.5 w-3.5" />
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
