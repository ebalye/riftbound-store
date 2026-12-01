export function formatPhp(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDeliveryMethod(method: string): string {
  if (method === "standard_shipping") return "Standard Courier (J&T / LBC)";
  if (method === "same_day_rider") return "Metro Manila Same-Day Rider";
  if (method === "local_pickup") return "Local Meetup / Pickup";
  return method;
}

export function formatFulfillmentStatus(status: string): string {
  if (status === "packing") return "Being Packed";
  if (status === "ready_for_shipping") return "Ready for Shipping";
  if (status === "shipped") return "Shipped";
  if (status === "unfulfilled") return "Unfulfilled";
  if (status === "cancelled") return "Cancelled";
  return status;
}
