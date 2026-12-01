export type CardImageVariant = "120w" | "240w" | "400w" | "full";

const OPENRIFT_CARD_IMAGE_RE =
  /(\/media\/cards\/.+?)-(?:120w|240w|400w|full)(\.webp(?:\?.*)?)$/i;

const VARIANT_WIDTH: Record<CardImageVariant, string> = {
  "120w": "120w",
  "240w": "240w",
  "400w": "400w",
  full: "800w",
};

export function getCardImageUrl(
  url: string | null | undefined,
  variant: CardImageVariant = "400w",
): string | undefined {
  if (!url) return undefined;
  if (!OPENRIFT_CARD_IMAGE_RE.test(url)) return url;
  return url.replace(OPENRIFT_CARD_IMAGE_RE, `$1-${variant}$2`);
}

export function getCardImageSrcSet(
  url: string | null | undefined,
  variants: CardImageVariant[] = ["240w", "400w", "full"],
): string | undefined {
  if (!url || !OPENRIFT_CARD_IMAGE_RE.test(url)) return undefined;
  return variants
    .map((variant) => `${getCardImageUrl(url, variant)} ${VARIANT_WIDTH[variant]}`)
    .join(", ");
}
