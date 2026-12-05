"use client";

import { useEffect, useRef } from "react";
import type { ElementType, ReactNode } from "react";
import gsap from "gsap";
import { runMedia } from "@/lib/animation-utils";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Animate each direct child in sequence instead of the wrapper. */
  stagger?: boolean;
  delay?: number;
}

/** Fade-and-rise reveal on scroll. Transform + opacity only. */
export default function Reveal({
  children,
  as: Tag = "div",
  className,
  stagger = false,
  delay = 0,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    return runMedia(root, (c) => {
      gsap.set(root, { autoAlpha: 1 });
      if (c.reduce) return;

      const targets = stagger ? Array.from(root.children) : [root];
      gsap.fromTo(
        targets,
        { y: 44, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          delay,
          ease: "power3.out",
          stagger: stagger ? 0.12 : 0,
          scrollTrigger: { trigger: root, start: "top 88%", once: true },
        },
      );
    });
  }, [stagger, delay]);

  return (
    <Tag ref={ref} className={cn("reveal-hide", className)}>
      {children}
    </Tag>
  );
}
