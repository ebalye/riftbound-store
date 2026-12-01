import { createClient } from "@supabase/supabase-js";

export type AppEnvironment = "production" | "test" | "development";

const rawEnv = (import.meta.env.VITE_APP_ENV ?? "").trim().toLowerCase();
export const appEnv: AppEnvironment =
  rawEnv === "production" || rawEnv === "prod"
    ? "production"
    : rawEnv === "test" || rawEnv === "staging"
      ? "test"
      : import.meta.env.PROD
        ? "production"
        : "development";

export const isProductionEnv = appEnv === "production";
export const isTestEnv = !isProductionEnv;

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
export const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "placeholder-anon-key";

export const isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      import.meta.env.VITE_SUPABASE_ANON_KEY),
);

export const supabase = createClient(supabaseUrl, supabaseKey);

export function getSellerAdminEmail(): string {
  return (import.meta.env.VITE_SELLER_ADMIN_EMAIL ?? "").trim().toLowerCase();
}
