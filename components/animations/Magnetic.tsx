"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";
import { MQ } from "@/lib/animation-utils";
import { cn } from "@/lib/utils";

interface MagneticProps {
  children: ReactNode;
  /** Fraction of the pointer offset the element follows. */
  strength?: number;
  className?: string;
}

/**
 * Magnetic hover wrapper. Moves itself, and any descendant marked data-magnetic-inner
 * moves a little further for a layered feel. Does nothing on touch or reduced motion.
 */
export default function Magnetic({ children, strength = 0.35, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const inner = el.querySelector<HTMLElement>("[data-magnetic-inner]");

    const mm = gsap.matchMedia();
    mm.add(MQ.pointer, () => {
      const config = { duration: 0.8, ease: "elastic.out(1, 0.4)" };
      const x = gsap.quickTo(el, "x", config);
      const y = gsap.quickTo(el, "y", config);
      const ix = inner ? gsap.quickTo(inner, "x", config) : null;
      const iy = inner ? gsap.quickTo(inner, "y", config) : null;

      let cx = 0;
      let cy = 0;
      const onEnter = () => {
        const rect = el.getBoundingClientRect();
        cx = rect.left + rect.width / 2;
        cy = rect.top + rect.height / 2;
      };
      const onMove = (e: PointerEvent) => {
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        x(dx * strength);
        y(dy * strength);
        ix?.(dx * strength * 0.5);
        iy?.(dy * strength * 0.5);
      };
      const onLeave = () => {
        x(0);
        y(0);
        ix?.(0);
        iy?.(0);
      };

      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        gsap.set(inner ? [el, inner] : el, { clearProps: "transform" });
      };
    });

    return () => mm.revert();
  }, [strength]);

  return (
    <span ref={ref} className={cn("inline-block", className)}>
      {children}
    </span>
  );
}
