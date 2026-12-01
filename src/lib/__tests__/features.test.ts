import { describe, expect, test } from "bun:test";
import { FEATURES, isFeatureEnabled, parseFeatureFlag } from "../features";

describe("feature flags", () => {
  test("parses truthy and falsy env values cleanly", () => {
    expect(parseFeatureFlag("true", false)).toBe(true);
    expect(parseFeatureFlag(" 1 ", false)).toBe(true);
    expect(parseFeatureFlag("ON", false)).toBe(true);
    expect(parseFeatureFlag("false", true)).toBe(false);
    expect(parseFeatureFlag("0", true)).toBe(false);
    expect(parseFeatureFlag("off", true)).toBe(false);
    expect(parseFeatureFlag(undefined, false)).toBe(false);
    expect(parseFeatureFlag("", true)).toBe(true);
    expect(parseFeatureFlag("unexpected", false)).toBe(false);
  });

  test("locks Xendit checkout, Meta Hub, Binder, and Buylist off by default", () => {
    expect(FEATURES.xenditCheckout).toBe(false);
    expect(FEATURES.metaHub).toBe(false);
    expect(FEATURES.binder).toBe(false);
    expect(FEATURES.buylist).toBe(false);
    expect(isFeatureEnabled("xenditCheckout")).toBe(false);
    expect(isFeatureEnabled("metaHub")).toBe(false);
    expect(isFeatureEnabled("binder")).toBe(false);
    expect(isFeatureEnabled("buylist")).toBe(false);
  });
});
