import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { getSellerAdminEmail, supabase } from "@/lib/supabase/client";
import { ensureUserProfile } from "@/services/profiles";

export function AuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const finishAuth = async () => {
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      }
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (user) {
        await ensureUserProfile(user).catch(() => undefined);
        const adminEmail = getSellerAdminEmail();
        const isAdmin =
          Boolean(adminEmail) &&
          (user.email ?? "").trim().toLowerCase() === adminEmail;
        navigate(isAdmin ? "/dashboard" : "/", { replace: true });
        return;
      }
      navigate("/dashboard/login", { replace: true });
    };

    void finishAuth();
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0D14] text-slate-300">
      <Loader2 className="h-6 w-6 animate-spin text-[#00E5FF]" />
    </div>
  );
}
