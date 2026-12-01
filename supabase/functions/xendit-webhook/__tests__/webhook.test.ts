import { describe, expect, it } from "bun:test";
import {
  resolveWebhookAction,
  timingSafeEqual,
} from "../webhook-handler";

describe("xendit webhook handler", () => {
  it("verifies x-callback-token in constant time", () => {
    expect(timingSafeEqual("secret_123", "secret_123")).toBe(true);
    expect(timingSafeEqual("secret_123", "secret_124")).toBe(false);
    expect(timingSafeEqual("short", "longer")).toBe(false);
  });

  it("maps PAID and EXPIRED statuses to the right actions", () => {
    const paid = resolveWebhookAction({
      id: "inv_1",
      external_id: "RB-1001",
      status: "PAID",
      payment_channel: "GCASH",
      paid_at: "2026-11-29T12:00:00Z",
    });
    expect(paid).toEqual({
      type: "mark_paid",
      orderNumber: "RB-1001",
      channel: "GCASH",
      paidAt: "2026-11-29T12:00:00Z",
    });

    const expired = resolveWebhookAction({
      id: "inv_2",
      external_id: "RB-1002",
      status: "EXPIRED",
    });
    expect(expired).toEqual({
      type: "mark_expired",
      orderNumber: "RB-1002",
    });
  });
});
