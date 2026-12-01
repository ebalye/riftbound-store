import type { ReactNode } from "react";

interface StickyRoundedCardProps {
  children: ReactNode;
  className?: string;
}

export function StickyRoundedCard({ children, className = "" }: StickyRoundedCardProps) {
  return (
    <div className="relative mx-auto max-w-[1220px] rounded-[36px] bg-white text-black overflow-x-clip sm:rounded-[44px]">
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-20 z-20 -mb-9 flex h-9 justify-between sm:-mb-11 sm:h-11"
      >
        <span
          className="h-9 w-9 sm:hidden"
          style={{
            background:
              "radial-gradient(circle 36px at 36px 36px, transparent 35.5px, #000000 36px)",
          }}
        />
        <span
          className="h-9 w-9 sm:hidden"
          style={{
            background:
              "radial-gradient(circle 36px at 0px 36px, transparent 35.5px, #000000 36px)",
          }}
        />
        <span
          className="hidden h-11 w-11 sm:block"
          style={{
            background:
              "radial-gradient(circle 44px at 44px 44px, transparent 43.5px, #000000 44px)",
          }}
        />
        <span
          className="hidden h-11 w-11 sm:block"
          style={{
            background:
              "radial-gradient(circle 44px at 0px 44px, transparent 43.5px, #000000 44px)",
          }}
        />
      </div>
      <div className={className}>{children}</div>
    </div>
  );
}
