"use client";

import { useEffect, useRef } from "react";
import type { ElementType } from "react";
import gsap from "gsap";
import { runMedia, whenIntroReady } from "@/lib/animation-utils";
import { cn } from "@/lib/utils";

interface SplitTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  /** "load" waits for the loader / page curtain; "scroll" triggers when scrolled into view. */
  mode?: "load" | "scroll";
  delay?: number;
  stagger?: number;
  /** Words rendered in the serif italic accent face. */
  italicWords?: string[];
}

/**
 * Masked, staggered word reveal. Words are split at render time (no layout-shifting
 * client split), and the full text is exposed to assistive tech once via a visually hidden node.
 */
export default function SplitText({
  text,
  as = "span",
  className,
  mode = "scroll",
  delay = 0,
  stagger = 0.06,
  italicWords = [],
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as as ElementType;
  const words = text.split(" ");

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    return runMedia(root, (c) => {
      gsap.set(root, { autoAlpha: 1 });
      if (c.reduce) return;

      const inners = root.querySelectorAll<HTMLElement>(".split-inner");
      gsap.set(inners, { yPercent: 115 });

      const vars: gsap.TweenVars = {
        yPercent: 0,
        duration: 1.1,
        ease: "power4.out",
        stagger,
        delay,
      };

      if (mode === "load") {
        const tween = gsap.to(inners, { ...vars, paused: true });
        return whenIntroReady(() => {
          tween.play();
        });
      }

      gsap.to(inners, {
        ...vars,
        scrollTrigger: { trigger: root, start: "top 88%", once: true },
      });
    });
  }, [mode, delay, stagger]);

  return (
    <Tag ref={ref} className={cn("reveal-hide", className)}>
      <span className="sr-only-text">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className="split-mask">
              <span
                className={cn(
                  "split-inner",
                  italicWords.includes(word.replace(/[.,]/g, "")) && "font-serif italic font-normal",
                )}
              >
                {word}
              </span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
