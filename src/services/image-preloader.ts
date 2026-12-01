import {
  getCardImageUrl,
  type CardImageVariant,
} from "@/lib/catalog/card-image";

const preloadedUrls = new Set<string>();

export function preloadCardImages(
  urls: Array<string | null | undefined>,
  maxCount = 48,
  variant?: CardImageVariant,
): void {
  if (typeof Image === "undefined") return;
  const queue: string[] = [];
  for (const rawUrl of urls) {
    const url = variant ? getCardImageUrl(rawUrl, variant) : (rawUrl ?? undefined);
    if (!url || preloadedUrls.has(url)) continue;
    preloadedUrls.add(url);
    queue.push(url);
    if (queue.length >= maxCount) break;
  }
  if (queue.length === 0) return;

  let index = 0;
  const concurrency = 6;

  const next = () => {
    if (index >= queue.length) return;
    const url = queue[index++];
    const img = new Image();
    img.decoding = "async";
    img.onload = next;
    img.onerror = next;
    img.src = url;
  };

  for (let i = 0; i < Math.min(concurrency, queue.length); i++) {
    next();
  }
}

export async function preloadAndDecodeImages(
  urls: Array<string | null | undefined>,
  variant: CardImageVariant = "240w",
  timeoutMs = 1500,
): Promise<void> {
  if (typeof Image === "undefined") return;
  const resolved = urls
    .map((u) => getCardImageUrl(u, variant))
    .filter((u): u is string => Boolean(u));
  if (resolved.length === 0) return;

  const decodeOne = (url: string) =>
    new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.fetchPriority = "high";
      const finish = () => {
        preloadedUrls.add(url);
        resolve();
      };
      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
      };
      img.onerror = finish;
      img.src = url;
      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === "function") {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
      }
    });

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, timeoutMs);
  });

  await Promise.race([Promise.all(resolved.map(decodeOne)), timeout]);
  if (timer !== undefined) clearTimeout(timer);
}
