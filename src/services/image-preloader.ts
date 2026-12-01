const preloadedUrls = new Set<string>();

export function preloadCardImages(
  urls: Array<string | null | undefined>,
  maxCount = 48,
): void {
  if (typeof Image === "undefined") return;
  const queue: string[] = [];
  for (const url of urls) {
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
