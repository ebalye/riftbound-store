import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { Home } from "jiggicons-react";
import { useAuthUser } from "@/hooks/useAuthUser";
import { EnvBadge } from "@/components/ui/EnvBadge";
import { FEATURES } from "@/lib/features";

const NAV_ITEMS = [
  { to: "/", label: "Storefront", end: true },
  { to: "/catalog", label: "Catalog" },
  { to: "/deckbuilder", label: "Deckbuilder" },
  ...(FEATURES.binder ? [{ to: "/binder", label: "Binder" }] : []),
  ...(FEATURES.buylist ? [{ to: "/buylist", label: "Buylist" }] : []),
  ...(FEATURES.metaHub ? [{ to: "/meta", label: "Meta" }] : []),
];

export function StoreNavbar() {
  const { user, isAdmin, signOut } = useAuthUser();
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
      isActive ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-30 bg-black/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1220px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-1.5">
              <img src="/logo.png" alt="Karl Evalle" className="h-full w-full object-contain" />
            </div>
            <span className="font-display whitespace-nowrap text-sm font-bold tracking-tight text-white">
              Karl Evalle
            </span>
          </Link>
          <EnvBadge />
        </div>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              <span className="inline-flex items-center gap-1.5">
                {item.end && <Home size={13} className="h-3.5 w-3.5" />}
                {item.label}
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <NavLink to="/account" className={linkClass}>Account</NavLink>
              <button
                type="button"
                onClick={() => void signOut()}
                aria-label="Sign out"
                className="rounded-full border border-zinc-800 p-2 text-zinc-400 transition hover:border-zinc-600 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <NavLink to="/signup" className={linkClass}>Sign up</NavLink>
          )}
          {isAdmin && (
            <Link
              to="/dashboard"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.98]"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-zinc-950 text-zinc-200 hover:border-white lg:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="flex flex-wrap items-center gap-1.5 border-t border-zinc-900 bg-black px-4 py-3 lg:hidden">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMenuOpen(false)} className={linkClass}>
              <span className="inline-flex items-center gap-1.5">
                {item.end && <Home size={13} className="h-3.5 w-3.5" />}
                {item.label}
              </span>
            </NavLink>
          ))}
          {user ? (
            <NavLink to="/account" onClick={() => setMenuOpen(false)} className={linkClass}>Account</NavLink>
          ) : (
            <NavLink to="/signup" onClick={() => setMenuOpen(false)} className={linkClass}>Sign up</NavLink>
          )}
          {isAdmin && (
            <Link
              to="/dashboard"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black"
            >
              <LayoutDashboard className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
