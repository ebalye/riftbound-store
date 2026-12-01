import { useEffect, useRef, useState, type Ref } from "react";
import {
  getCardImageSrcSet,
  getCardImageUrl,
  type CardImageVariant,
} from "@/lib/catalog/card-image";

interface CardImageProps {
  src: string | null | undefined;
  alt: string;
  variant?: CardImageVariant;
  srcSetVariants?: CardImageVariant[];
  sizes?: string;
  priority?: boolean;
  className?: string;
  wrapperClassName?: string;
  draggable?: boolean;
  imgRef?: Ref<HTMLImageElement>;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (!ref) return;
  if (typeof ref === "function") ref(value);
  else (ref as { current: T | null }).current = value;
}

export function CardImage({
  src,
  alt,
  variant = "400w",
  srcSetVariants,
  sizes,
  priority = false,
  className = "h-full w-full object-cover",
  wrapperClassName = "",
  draggable,
  imgRef,
}: CardImageProps) {
  const resolvedSrc = getCardImageUrl(src, variant);
  const srcSet = srcSetVariants ? getCardImageSrcSet(src, srcSetVariants) : undefined;
  const localRef = useRef<HTMLImageElement | null>(null);
  const [readySrc, setReadySrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const isLoaded = Boolean(resolvedSrc && readySrc === resolvedSrc);
  const isFailed = Boolean(resolvedSrc && failedSrc === resolvedSrc);

  useEffect(() => {
    const img = localRef.current;
    if (!img || !resolvedSrc) return;
    if (img.complete && img.naturalWidth > 0) {
      let cancelled = false;
      const done = () => {
        if (!cancelled) setReadySrc(resolvedSrc);
      };
      if (typeof img.decode === "function") {
        img.decode().then(done, done);
      } else {
        done();
      }
      return () => {
        cancelled = true;
      };
    }
  }, [resolvedSrc]);

  const handleLoad = () => {
    if (!resolvedSrc) return;
    const img = localRef.current;
    const markReady = () => setReadySrc(resolvedSrc);
    if (img && typeof img.decode === "function") {
      img.decode().then(markReady, markReady);
    } else {
      markReady();
    }
  };

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-zinc-950 ${wrapperClassName}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-zinc-950 transition-opacity duration-300 ${
          isLoaded ? "opacity-0" : "opacity-100"
        }`}
      >
        <div
          className={`absolute inset-[7%] rounded-md border border-zinc-800/80 bg-zinc-900/50 ${
            !resolvedSrc || isFailed ? "" : "animate-pulse"
          }`}
        />
        <span className="h-3.5 w-3.5 rotate-45 rounded-[2px] border border-zinc-700/80 bg-zinc-900" />
      </div>

      {resolvedSrc && !isFailed && (
        <img
          ref={(el) => {
            localRef.current = el;
            assignRef(imgRef, el);
          }}
          src={resolvedSrc}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          draggable={draggable}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          onLoad={handleLoad}
          onError={() => setFailedSrc(resolvedSrc)}
          className={`transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${className}`}
        />
      )}
    </div>
  );
}
