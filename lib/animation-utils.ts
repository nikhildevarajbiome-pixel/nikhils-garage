import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

/* -------------------------------------------------------------------------- */
/*  GSAP registration                                                          */
/* -------------------------------------------------------------------------- */

let registered = false;

export function registerGsap(): void {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  // Avoid refresh storms from mobile address-bar resizes.
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

/* -------------------------------------------------------------------------- */
/*  Media queries (single source of truth)                                     */
/* -------------------------------------------------------------------------- */

export const MQ = {
  /** Full cinematic scrolling experience. */
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  /** Simplified animation, native touch scrolling. */
  mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  /** Custom cursor and magnetic hover. */
  pointer: "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  /** Cursor-following project previews. */
  followPreview:
    "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
} as const;

export interface MotionConditions {
  desktop: boolean;
  mobile: boolean;
  reduce: boolean;
}

/**
 * Runs `setup` inside gsap.matchMedia so everything created (tweens, ScrollTriggers,
 * pins) is reverted automatically on unmount and whenever the viewport crosses a breakpoint.
 * Returns the cleanup function — return it straight from useEffect.
 */
export function runMedia(
  scope: Element,
  setup: (conditions: MotionConditions) => void | (() => void),
): () => void {
  registerGsap();
  const mm = gsap.matchMedia(scope);
  mm.add({ desktop: MQ.desktop, mobile: MQ.mobile, reduce: MQ.reduce }, (context) => {
    const conditions = context.conditions as unknown as MotionConditions;
    return setup(conditions);
  });
  return () => mm.revert();
}

/* -------------------------------------------------------------------------- */
/*  Intro / page-reveal gate                                                   */
/*  Hero and case-study headings wait for the loader or page curtain.          */
/* -------------------------------------------------------------------------- */

let introReady = false;
const waiters = new Set<() => void>();

export function resetIntro(): void {
  introReady = false;
}

export function markIntroReady(): void {
  introReady = true;
  waiters.forEach((cb) => cb());
  waiters.clear();
}

export function whenIntroReady(cb: () => void): () => void {
  if (introReady) {
    cb();
    return () => {};
  }
  waiters.add(cb);
  return () => {
    waiters.delete(cb);
  };
}

/* -------------------------------------------------------------------------- */
/*  Lenis handle (one instance, driven by the GSAP ticker)                     */
/* -------------------------------------------------------------------------- */

let lenisInstance: Lenis | null = null;

export function setLenis(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function scrollToTarget(
  target: string | number | HTMLElement,
  options: { immediate?: boolean; offset?: number; duration?: number } = {},
): void {
  if (lenisInstance) {
    if (options.immediate) {
      // Sync Lenis to the real page first. Its remembered position can go stale (e.g. after iOS
      // touch momentum or an interrupted smooth scroll); scrollTo() then sees "already there" and
      // does nothing, so a new page opened at the old scroll position (often the footer).
      // Re-measure too: after a route change Lenis can still hold the previous page's height and
      // would clamp the jump to it (a section link from a short page stopped half-way).
      lenisInstance.resize();
      lenisInstance.reset();
      if (typeof target === "number") {
        window.scrollTo(0, target + (options.offset ?? 0));
        lenisInstance.reset();
        return;
      }
    }
    lenisInstance.scrollTo(target, options);
    return;
  }
  const behavior: ScrollBehavior = options.immediate ? "auto" : "smooth";
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior });
    return;
  }
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  el?.scrollIntoView({ behavior });
}

/* -------------------------------------------------------------------------- */
/*  Small helpers                                                              */
/* -------------------------------------------------------------------------- */

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;
}
