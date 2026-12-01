import { appEnv, isProductionEnv } from "@/lib/supabase/client";

export function EnvBadge() {
  if (isProductionEnv) return null;

  const label = appEnv === "test" ? "TEST ENV" : "LOCAL";
  return (
    <span
      title={`Running in ${appEnv} environment`}
      className="inline-flex shrink-0 items-center rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-amber-300"
    >
      {label}
    </span>
  );
}
