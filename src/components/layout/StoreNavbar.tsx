import { Link, NavLink } from "react-router-dom";
import { LayoutDashboard, LogOut, Sparkles } from "lucide-react";
import { useAuthUser } from "@/hooks/useAuthUser";

export function StoreNavbar() {
  const { user, signOut } = useAuthUser();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition ${
      isActive
        ? "bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30"
        : "text-slate-300 hover:bg-[#1E2235] hover:text-white border border-transparent"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#1E2235] bg-[#0B0D14]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00E5FF] text-[#0B0D14] shadow-lg shadow-[#00E5FF]/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display block text-sm font-bold tracking-wide text-white">
              RIFTBOUND ARCANE EXCHANGE
            </span>
            <span className="block font-mono text-[10px] tracking-wider text-[#F5B841] uppercase">
              PH Singles &amp; Catalog
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/" end className={linkClass}>
            Storefront
          </NavLink>
          <NavLink to="/catalog" className={linkClass}>
            Catalog
          </NavLink>
          <NavLink to="/deckbuilder" className={linkClass}>
            Deckbuilder
          </NavLink>
          <NavLink to="/binder" className={linkClass}>
            Binder
          </NavLink>
          <NavLink to="/buylist" className={linkClass}>
            Buylist
          </NavLink>
          <NavLink to="/meta" className={linkClass}>
            Meta
          </NavLink>
          {user ? (
            <>
              <NavLink to="/account" className={linkClass}>
                Account
              </NavLink>
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#131624] px-3 py-1.5 font-mono text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <NavLink to="/signup" className={linkClass}>
              Sign up
            </NavLink>
          )}
          <Link
            to="/dashboard"
            className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#131624] px-3 py-1.5 font-mono text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/60 hover:text-[#00E5FF]"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
