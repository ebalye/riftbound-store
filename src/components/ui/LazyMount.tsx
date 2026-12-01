import { useRef, type ReactNode } from "react";
import { useInView } from "@/hooks/useInView";

interface LazyMountProps {
  children: ReactNode;
  rootMargin?: string;
  minHeight?: string;
  className?: string;
}

export function LazyMount({
  children,
  rootMargin = "160px",
  minHeight = "240px",
  className = "",
}: LazyMountProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { rootMargin, once: true });

  return (
    <div ref={ref} style={!inView ? { minHeight } : undefined} className={className}>
      {inView ? children : <div className="h-48 w-full animate-pulse rounded-xl bg-zinc-900/70" />}
    </div>
  );
}
