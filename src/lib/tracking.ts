export function getCourierTrackingUrl(
  courier: string | null | undefined,
  trackingNumber: string,
): string {
  const code = encodeURIComponent(trackingNumber.trim());
  const normalized = (courier ?? "LBC").toUpperCase();
  if (normalized === "J&T" || normalized === "J&T EXPRESS") {
    return `https://www.jtexpress.ph/trajectoryQuery?waybillNo=${code}`;
  }
  return `https://www.lbcexpress.com/track/?tracking_no=${code}`;
}
