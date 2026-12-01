import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSellerAdminEmail, supabase } from "@/lib/supabase/client";

export function useAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    const checkUser = (currentUser: User | null) => {
      if (!currentUser) {
        setUser(null);
        setUnauthorized(false);
        setLoading(false);
        return;
      }
      const adminEmail = getSellerAdminEmail();
      const userEmail = (currentUser.email ?? "").trim().toLowerCase();
      if (adminEmail && userEmail !== adminEmail) {
        setUser(null);
        setUnauthorized(true);
      } else {
        setUser(currentUser);
        setUnauthorized(false);
      }
      setLoading(false);
    };

    supabase.auth.getSession().then(({ data }) => {
      checkUser(data.session?.user ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      checkUser(session?.user ?? null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  return { user, loading, unauthorized };
}
