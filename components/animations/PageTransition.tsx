"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MQ,
  getLenis,
  markIntroReady,
  registerGsap,
  resetIntro,
  scrollToTarget,
} from "@/lib/animation-utils";

interface TransitionContextValue {
  navigate: (href: string) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigate: (href) => {
    window.location.assign(href);
  },
});

export function usePageTransition(): TransitionContextValue {
  return useContext(TransitionContext);
}

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/** Stop every kind of scrolling: Lenis, and native (iOS) touch momentum, which a plain scrollTo can't cancel. */
function freezeScroll(): () => void {
  const html = document.documentElement;
  const lenis = getLenis();
  lenis?.stop();
  const prev = html.style.overflow;
  html.style.overflow = "hidden";
  return () => {
    html.style.overflow = prev;
    lenis?.start();
  };
}

/** Jump to `y`, now and on each frame for `ms`, so late layout shifts can't move the page off it. */
function holdAt(y: number, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const end = performance.now() + ms;
    const step = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (Math.abs(window.scrollY - Math.min(y, max)) > 1) scrollToTarget(y, { immediate: true });
      if (performance.now() < end) requestAnimationFrame(step);
      else resolve();
    };
    step();
  });
}

/* Where the home page was when a project was opened, so coming back lands on the same card. */
const RETURN_KEY = "nd-return-y";

function saveReturnPosition(): void {
  try {
    sessionStorage.setItem(RETURN_KEY, String(Math.round(window.scrollY)));
  } catch {}
}

function takeReturnPosition(): number | null {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY);
    sessionStorage.removeItem(RETURN_KEY);
    return raw === null ? null : Number(raw);
  } catch {
    return null;
  }
}

/** Back to the saved spot on the home page, once its pinned sections have been measured. */
async function restoreReturnPosition(y: number): Promise<void> {
  await nextFrame();
  ScrollTrigger.refresh();
  await holdAt(y, 120);
  // Fonts arriving late change the page height: only then measure the pinned gallery again.
  if (document.fonts && document.fonts.status !== "loaded") {
    await document.fonts.ready;
    ScrollTrigger.refresh();
    await holdAt(y, 120);
  }
  ScrollTrigger.update();
}

/* Curtain timings (seconds). Kept short so moving between pages feels quick. */
const RISE = 0.55;
const LIFT = 0.6;
/** Same-page links further away than this many screens use the curtain instead of a long glide. */
const LONG_JUMP = 4;

/**
 * Curved curtain page transitions. The curtain rises over the current page, the route
 * changes underneath it, then it lifts away to reveal the new page.
 * Same-page links glide when the section is near and use the curtain when it is far.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pending = useRef<(() => void) | null>(null);
  const lastPath = useRef(pathname);

  // The browser must never restore an old scroll position on its own.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  // Route committed: either resolve a pending curtain, or handle back/forward navigation.
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (pending.current) {
      pending.current();
      pending.current = null;
      return;
    }
    registerGsap();
    // Browser back from a project page: return to where that project was opened.
    const saved = pathname === "/" ? takeReturnPosition() : null;
    if (saved !== null) {
      // Cover the page while it jumps to the saved spot, so the top of the page never flashes first.
      const curtain = curtainRef.current;
      const covered = !!curtain && !busy.current && !window.matchMedia(MQ.reduce).matches;
      if (curtain && covered) {
        busy.current = true;
        gsap.killTweensOf(curtain);
        gsap.set(curtain, { visibility: "visible", y: 0 });
      }
      scrollToTarget(0, { immediate: true });
      void restoreReturnPosition(saved).then(() => {
        if (!curtain || !covered) return;
        gsap.to(curtain, {
          y: "-116vh",
          duration: LIFT,
          ease: "power4.inOut",
          onComplete: () => {
            gsap.set(curtain, { visibility: "hidden" });
            busy.current = false;
          },
        });
      });
      return;
    }
    scrollToTarget(0, { immediate: true });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname]);

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      const target = url.pathname + url.search + url.hash;

      // Same page: just scroll.
      if (url.origin === window.location.origin && url.pathname === window.location.pathname) {
        const goal = url.hash ? document.querySelector<HTMLElement>(url.hash) : 0;
        if (goal === null) return;
        const distance = goal === 0 ? window.scrollY : Math.abs(goal.getBoundingClientRect().top);
        const cover = curtainRef.current;
        // Nearby: glide there. Far away, gliding would flash every section past in a second and a half,
        // so the curtain covers the page while it jumps.
        if (
          !cover ||
          busy.current ||
          distance < window.innerHeight * LONG_JUMP ||
          window.matchMedia(MQ.reduce).matches
        ) {
          scrollToTarget(goal);
          return;
        }
        registerGsap();
        busy.current = true;
        const release = freezeScroll();
        void (async () => {
          gsap.set(cover, { visibility: "visible", y: "116vh" });
          await new Promise<void>((done) =>
            gsap.to(cover, { y: 0, duration: RISE, ease: "power4.inOut", onComplete: done }),
          );
          release();
          scrollToTarget(goal, { immediate: true });
          ScrollTrigger.update();
          await nextFrame();
          await new Promise<void>((done) =>
            gsap.to(cover, { y: "-116vh", duration: LIFT, ease: "power4.inOut", onComplete: done }),
          );
          gsap.set(cover, { visibility: "hidden" });
          busy.current = false;
        })();
        return;
      }

      const from = window.location.pathname;
      if (from === "/" && url.pathname.startsWith("/work/")) saveReturnPosition();
      // "All work" (or the menu's Work link) from a project page returns to the card you came from.
      // Any other way home just clears the saved spot.
      const saved = url.pathname === "/" ? takeReturnPosition() : null;
      const returnY = from.startsWith("/work/") && url.hash === "#work" ? saved : null;

      const curtain = curtainRef.current;
      if (!curtain || busy.current || window.matchMedia(MQ.reduce).matches) {
        router.push(target);
        return;
      }

      registerGsap();
      busy.current = true;
      resetIntro();

      const routeReady = new Promise<void>((resolve) => {
        pending.current = resolve;
      });

      // Kill any running flick/momentum scroll right away, before it can carry onto the new page.
      const unfreeze = freezeScroll();

      void (async () => {
        gsap.set(curtain, { visibility: "visible", y: "116vh" });
        await new Promise<void>((done) =>
          gsap.to(curtain, { y: 0, duration: RISE, ease: "power4.inOut", onComplete: done }),
        );

        router.push(target, { scroll: false });
        await Promise.race([routeReady, new Promise<void>((r) => setTimeout(r, 4000))]);
        pending.current = null;

        scrollToTarget(0, { immediate: true });
        await nextFrame();
        ScrollTrigger.refresh();
        if (returnY !== null) {
          unfreeze();
          await restoreReturnPosition(returnY);
        } else if (url.hash) {
          unfreeze();
          scrollToTarget(url.hash, { immediate: true });
        } else {
          await holdAt(0, 150);
          unfreeze();
          scrollToTarget(0, { immediate: true });
        }

        markIntroReady();
        await new Promise<void>((done) =>
          gsap.to(curtain, {
            y: "-116vh",
            duration: LIFT,
            ease: "power4.inOut",
            onComplete: done,
          }),
        );
        gsap.set(curtain, { visibility: "hidden" });
        busy.current = false;
      })();
    },
    [router],
  );

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="curtain z-[90]"
        style={{ visibility: "hidden", transform: "translateY(116vh)" }}
      />
    </TransitionContext.Provider>
  );
}
