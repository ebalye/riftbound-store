import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function usePageFadeIn(
  ref: RefObject<HTMLElement | null>,
  keyDep?: string,
) {
  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.32, ease: "power2.out", clearProps: "transform" },
      );
    }, ref);
    return () => ctx.revert();
  }, [ref, keyDep]);
}

export function useStaggerGrid(
  ref: RefObject<HTMLElement | null>,
  itemSelector = "[data-gsap-card]",
  triggerKey?: number | string,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const targets = el.querySelectorAll(itemSelector);
    if (targets.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y: 14, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.35,
          stagger: { amount: 0.22, from: "start" },
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [ref, itemSelector, triggerKey]);
}

export function useCatalogRowScrollEffects(
  scrollerRef: RefObject<HTMLElement | null>,
  triggerKey?: number | string,
) {
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || prefersReducedMotion()) return;
    const rows = Array.from(scroller.querySelectorAll<HTMLElement>("[data-gsap-row]"));
    if (rows.length === 0) return;

    const ctx = gsap.context(() => {
      for (const row of rows) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            scroller,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.08,
          },
        });
        tl.fromTo(row, { scale: 0.82, opacity: 0.1 }, { scale: 1, opacity: 1, duration: 0.3, ease: "power1.out" })
          .to(row, { scale: 1, opacity: 1, duration: 0.4, ease: "none" })
          .to(row, { scale: 0.82, opacity: 0.1, duration: 0.3, ease: "power1.in" });
      }
    }, scrollerRef);

    let rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    ro.observe(scroller);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      ctx.revert();
    };
  }, [scrollerRef, triggerKey]);
}

export function useModalTransition(
  panelRef: RefObject<HTMLElement | null>,
  backdropRef: RefObject<HTMLElement | null>,
  open: boolean,
) {
  useEffect(() => {
    if (!open || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out" });
      }
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, scale: 0.95, y: 10 },
          { opacity: 1, scale: 1, y: 0, duration: 0.26, ease: "power3.out", clearProps: "transform" },
        );
      }
    });
    return () => ctx.revert();
  }, [panelRef, backdropRef, open]);
}

export function useDrawerSlide(
  drawerRef: RefObject<HTMLElement | null>,
  backdropRef: RefObject<HTMLElement | null>,
  open: boolean,
) {
  useEffect(() => {
    if (!open || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power1.out" });
      }
      if (drawerRef.current) {
        gsap.fromTo(drawerRef.current, { x: "100%" }, { x: "0%", duration: 0.28, ease: "power3.out", clearProps: "transform" });
      }
    });
    return () => ctx.revert();
  }, [drawerRef, backdropRef, open]);
}
