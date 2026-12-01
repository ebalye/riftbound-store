import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import { fetchUserRole, isAdminRole } from "@/services/profiles";

export function useAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    let active = true;

    const checkUser = async (currentUser: User | null) => {
      if (!active) return;
      if (!currentUser) {
        setUser(null);
        setUnauthorized(false);
        setLoading(false);
        return;
      }
      const role = await fetchUserRole(currentUser.id);
      if (!active) return;
      if (!isAdminRole(role)) {
        setUser(null);
        setUnauthorized(true);
      } else {
        setUser(currentUser);
        setUnauthorized(false);
      }
      setLoading(false);
    };

    void supabase.auth.getSession().then(({ data }) => {
      void checkUser(data.session?.user ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      void checkUser(session?.user ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { user, loading, unauthorized };
}
