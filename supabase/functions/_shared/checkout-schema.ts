import { z } from "npm:zod@3.24.2";

const addressSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  address1: z.string().trim().min(1),
  address2: z.string().trim().optional().default(""),
  city: z.string().trim().min(1),
  province: z.string().trim().min(1),
  postalCode: z.string().trim().min(1),
  country: z.string().trim().default("Philippines"),
  phone: z.string().trim().min(7),
});

export const checkoutPayloadSchema = z.object({
  customerEmail: z.string().trim().email(),
  marketingOptIn: z.boolean().default(false),
  deliveryMethod: z.enum([
    "standard_shipping",
    "same_day_rider",
    "local_pickup",
  ]),
  paymentMethod: z.enum(["xendit", "bank_transfer"]).default("xendit"),
  paymentProofUrl: z.string().url().optional(),
  bankReference: z.string().trim().max(120).optional().default(""),
  meetupLocationId: z.string().uuid().optional(),
  meetupLocationName: z.string().trim().max(200).optional(),
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  customerNote: z.string().trim().max(500).optional().default(""),
  items: z
    .array(
      z.object({
        listingId: z.string().uuid(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

export type CheckoutPayload = z.infer<typeof checkoutPayloadSchema>;

export function computeShippingFee(
  method: CheckoutPayload["deliveryMethod"],
): number {
  if (method === "standard_shipping") return 120;
  return 0;
}
