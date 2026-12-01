import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookMarked, Layers, Loader2, Repeat } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { useAuthUser } from "@/hooks/useAuthUser";
import { fetchMyOrders } from "@/services/account";
import { AccountOrdersList } from "@/components/account/AccountOrdersList";
import { FEATURES } from "@/lib/features";
import type { Order } from "@/types/store";

export function AccountPage() {
  const { user, loading: authLoading } = useAuthUser();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.email) {
      setLoading(false);
      return;
    }
    void fetchMyOrders(user.email).then((data) => {
      setOrders(data);
      setLoading(false);
    });
  }, [user?.email]);

  return (
    <StoreLayout>
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {authLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-[#00E5FF]" />
          </div>
        ) : !user ? (
          <div className="rounded-xl border border-[#1E2235] bg-[#131624] p-10 text-center space-y-3">
            <h1 className="font-display text-xl font-bold text-white">
              Sign in to view your Account
            </h1>
            <p className="text-sm text-slate-400">
              Access your order history, cloud decks, and collection binder.
            </p>
            <Link
              to="/dashboard/login"
              className="font-mono inline-block rounded-lg bg-[#00E5FF] px-5 py-2.5 text-xs font-bold text-[#0B0D14]"
            >
              Sign in / Google
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E2235] bg-[#131624] p-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-white">
                  {user.user_metadata?.full_name ?? user.email}
                </h1>
                <p className="font-mono text-xs text-slate-400">{user.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {FEATURES.binder && (
                  <Link
                    to="/binder"
                    className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-slate-200 hover:border-[#00E5FF]"
                  >
                    <BookMarked className="h-3.5 w-3.5 text-[#00E5FF]" />
                    My Binder
                  </Link>
                )}
                <Link
                  to="/deckbuilder"
                  className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-slate-200 hover:border-[#00E5FF]"
                >
                  <Layers className="h-3.5 w-3.5 text-[#F5B841]" />
                  Decks
                </Link>
                {FEATURES.buylist && (
                  <Link
                    to="/buylist"
                    className="font-mono inline-flex items-center gap-1.5 rounded-lg border border-[#262B40] bg-[#0B0D14] px-3 py-2 text-xs text-slate-200 hover:border-[#00E5FF]"
                  >
                    <Repeat className="h-3.5 w-3.5 text-emerald-400" />
                    Buylist
                  </Link>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-white">
                Order History
              </h2>
              {loading ? (
                <div className="h-32 animate-pulse rounded-xl bg-[#131624]" />
              ) : (
                <AccountOrdersList orders={orders} />
              )}
            </div>
          </>
        )}
      </div>
    </StoreLayout>
  );
}
