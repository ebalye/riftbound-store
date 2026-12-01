import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import {
  fetchUserRole,
  isAdminRole,
  type PermissionRole,
} from "@/services/profiles";

export function useAuthUser() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<PermissionRole>("customer");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const syncUser = async (currentUser: User | null) => {
      if (!active) return;
      setUser(currentUser);
      if (currentUser) {
        const nextRole = await fetchUserRole(currentUser.id);
        if (active) setRole(nextRole);
      } else {
        setRole("customer");
      }
      if (active) setLoading(false);
    };

    void supabase.auth.getSession().then(({ data }) => {
      void syncUser(data.session?.user ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncUser(session?.user ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return { user, role, isAdmin: isAdminRole(role), loading, signOut };
}
