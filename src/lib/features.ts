export type FeatureKey = "xenditCheckout" | "metaHub" | "binder" | "buylist";

export function parseFeatureFlag(
  raw: string | undefined,
  defaultValue: boolean,
): boolean {
  if (!raw) return defaultValue;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "on") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "off") {
    return false;
  }
  return defaultValue;
}

const env = (import.meta.env ?? {}) as Record<string, string | undefined>;

export const FEATURES: Record<FeatureKey, boolean> = {
  xenditCheckout: parseFeatureFlag(env.VITE_FEATURE_XENDIT, false),
  metaHub: parseFeatureFlag(env.VITE_FEATURE_META, false),
  binder: parseFeatureFlag(env.VITE_FEATURE_BINDER, false),
  buylist: parseFeatureFlag(env.VITE_FEATURE_BUYLIST, false),
};

export function isFeatureEnabled(key: FeatureKey): boolean {
  return FEATURES[key];
}
