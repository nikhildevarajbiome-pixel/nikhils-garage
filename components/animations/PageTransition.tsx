"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MQ,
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

/**
 * Curved curtain page transitions. The curtain rises over the current page, the route
 * changes underneath it, then it lifts away to reveal the new page.
 * Same-page hash links scroll smoothly instead of transitioning.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pending = useRef<(() => void) | null>(null);
  const lastPath = useRef(pathname);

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
    scrollToTarget(0, { immediate: true });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname]);

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      const target = url.pathname + url.search + url.hash;

      // Same page: just scroll.
      if (url.origin === window.location.origin && url.pathname === window.location.pathname) {
        if (url.hash) scrollToTarget(url.hash);
        else scrollToTarget(0);
        return;
      }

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

      void (async () => {
        gsap.set(curtain, { visibility: "visible", y: "116vh" });
        await new Promise<void>((done) =>
          gsap.to(curtain, { y: 0, duration: 0.75, ease: "power4.inOut", onComplete: done }),
        );

        router.push(target, { scroll: false });
        await Promise.race([routeReady, new Promise<void>((r) => setTimeout(r, 4000))]);
        pending.current = null;

        scrollToTarget(0, { immediate: true });
        await nextFrame();
        ScrollTrigger.refresh();
        if (url.hash) scrollToTarget(url.hash, { immediate: true });

        markIntroReady();
        await new Promise<void>((done) =>
          gsap.to(curtain, {
            y: "-116vh",
            duration: 0.85,
            delay: 0.1,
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
