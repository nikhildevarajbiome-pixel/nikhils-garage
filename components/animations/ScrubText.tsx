"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { runMedia } from "@/lib/animation-utils";
import { cn } from "@/lib/utils";

interface ScrubTextProps {
  text: string;
  className?: string;
}

/** Words light up progressively as the paragraph scrolls through the viewport. */
export default function ScrubText({ text, className }: ScrubTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    return runMedia(root, (c) => {
      if (c.reduce) return;
      const targets = root.querySelectorAll<HTMLElement>(".scrub-word");
      gsap.to(targets, {
        opacity: 1,
        ease: "none",
        stagger: 0.12,
        scrollTrigger: {
          trigger: root,
          start: "top 82%",
          end: "bottom 48%",
          scrub: true,
        },
      });
    });
  }, []);

  return (
    <p ref={ref} className={cn(className)}>
      <span className="sr-only-text">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className="scrub-word inline-block">{word}</span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </p>
  );
}
