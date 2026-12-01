import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  const { user, loading, unauthorized } = useAdminAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to={unauthorized ? "/dashboard/login?error=unauthorized" : "/dashboard/login"}
        replace
      />
    );
  }

  return <>{children}</>;
}
