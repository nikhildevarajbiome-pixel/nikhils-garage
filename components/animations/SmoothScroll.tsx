"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { MQ, registerGsap, setLenis } from "@/lib/animation-utils";

/**
 * One Lenis instance, driven by the GSAP ticker so ScrollTrigger and smooth scrolling
 * share a single animation loop. Touch devices keep native scrolling (Lenis default),
 * and reduced-motion users get no smoothing at all.
 */
export default function SmoothScroll() {
  useEffect(() => {
    registerGsap();
    if (window.matchMedia(MQ.reduce).matches) return;

    const lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    setLenis(lenis);

    lenis.on("scroll", () => ScrollTrigger.update());
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
