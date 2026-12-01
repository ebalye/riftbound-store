import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type TextAnimPreset = "fade-up" | "slide-left" | "slide-right" | "scale-pop" | "clip-reveal";

const ENTER_FROM: Record<TextAnimPreset, gsap.TweenVars> = {
  "fade-up": { opacity: 0, y: 26 },
  "slide-left": { opacity: 0, x: -32 },
  "slide-right": { opacity: 0, x: 32 },
  "scale-pop": { opacity: 0, scale: 0.92, y: 16 },
  "clip-reveal": { opacity: 0, y: 16, clipPath: "inset(0 0 100% 0)" },
};

const EXIT_TOP: Record<TextAnimPreset, gsap.TweenVars> = {
  "fade-up": { opacity: 0, y: -22 },
  "slide-left": { opacity: 0, x: 28 },
  "slide-right": { opacity: 0, x: -28 },
  "scale-pop": { opacity: 0, scale: 0.94, y: -14 },
  "clip-reveal": { opacity: 0, y: -14, clipPath: "inset(100% 0 0% 0)" },
};

const VISIBLE_STATE: gsap.TweenVars = {
  opacity: 1,
  x: 0,
  y: 0,
  scale: 1,
  clipPath: "inset(0 0 0% 0)",
  duration: 0.5,
  ease: "power3.out",
  overwrite: "auto",
};

export function useMixedTextScrollAnimations(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (
      !root ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-text-anim]"));
    if (targets.length === 0) return;

    const ctx = gsap.context(() => {
      for (const el of targets) {
        const key = (el.dataset.textAnim as TextAnimPreset) || "fade-up";
        const fromEnter = ENTER_FROM[key] ?? ENTER_FROM["fade-up"];
        const toTop = EXIT_TOP[key] ?? EXIT_TOP["fade-up"];
        const delay = Number(el.dataset.textDelay ?? 0);

        gsap.set(el, fromEnter);

        ScrollTrigger.create({
          trigger: el,
          start: "top 86%",
          end: "bottom 14%",
          onEnter: () => gsap.fromTo(el, fromEnter, { ...VISIBLE_STATE, delay }),
          onLeave: () => gsap.to(el, { ...toTop, duration: 0.35, ease: "power2.in", overwrite: "auto" }),
          onEnterBack: () => gsap.fromTo(el, toTop, { ...VISIBLE_STATE, delay }),
          onLeaveBack: () => gsap.to(el, { ...fromEnter, duration: 0.35, ease: "power2.in", overwrite: "auto" }),
        });
      }
    }, ref);

    let rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    ro.observe(root);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      ctx.revert();
    };
  }, [ref]);
}
