import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import {
  isAdminRole,
  normalizePermissionRole,
  type PermissionRole,
} from "@/lib/roles";

export { isAdminRole, type PermissionRole };

export async function fetchUserRole(userId: string): Promise<PermissionRole> {
  if (!isSupabaseConfigured || !userId) return "customer";
  const { data, error } = await supabase
    .from("profiles")
    .select("permission_role")
    .eq("id", userId)
    .maybeSingle();
  if (error || !data?.permission_role) return "customer";
  return normalizePermissionRole(data.permission_role);
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (!isSupabaseConfigured) return;
  const meta = user.user_metadata ?? {};
  const fullName =
    (meta.full_name as string | undefined) ??
    (meta.name as string | undefined) ??
    null;
  const avatarUrl =
    (meta.avatar_url as string | undefined) ??
    (meta.picture as string | undefined) ??
    null;

  await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email ?? "",
      full_name: fullName,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
}
