"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";
import { runMedia } from "@/lib/animation-utils";
import { cn } from "@/lib/utils";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Parallax travel of the image, as a percentage of its height (0 disables). */
  parallax?: number;
}

/**
 * Scroll-driven masked reveal for device frames. Uses the two-layer mask technique
 * (outer layer rises while the inner counter-moves) so only transforms animate.
 * Looks for [data-mask-a], [data-mask-b] and [data-parallax] produced by BrowserFrame / PhoneFrame.
 */
export default function ScrollReveal({ children, className, parallax = 6 }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    return runMedia(root, (c) => {
      if (c.reduce) return;
      const a = root.querySelectorAll("[data-mask-a]");
      const b = root.querySelectorAll("[data-mask-b]");
      const img = root.querySelectorAll("[data-parallax]");

      gsap
        .timeline({
          scrollTrigger: {
            trigger: root,
            start: "top 92%",
            end: c.desktop ? "top 35%" : "top 55%",
            scrub: c.desktop ? 0.6 : true,
          },
        })
        .fromTo(a, { yPercent: 100 }, { yPercent: 0, ease: "none" }, 0)
        .fromTo(b, { yPercent: -100 }, { yPercent: 0, ease: "none" }, 0);

      if (c.desktop && parallax > 0) {
        gsap.set(img, { scale: 1.12 });
        gsap.fromTo(
          img,
          { yPercent: -parallax },
          {
            yPercent: parallax,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }
    });
  }, [parallax]);

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
