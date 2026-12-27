"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { blurProps } from "@/lib/blur";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrowserFrame, PhoneFrame } from "@/components/projects/DeviceFrames";
import { registerGsap, runMedia } from "@/lib/animation-utils";
import type { Screenshot } from "@/lib/projects";

interface FullPagePreviewProps {
  shot: Screenshot;
  domain: string;
  device: "desktop" | "mobile";
}

/**
 * Scroll-driven full-page preview: the full-page screenshot pans through a fixed device
 * window as the visitor scrolls past it.
 */
export default function FullPagePreview({ shot, domain, device }: FullPagePreviewProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    return runMedia(root, (c) => {
      if (c.reduce) return;
      const screen = root.querySelector<HTMLElement>("[data-screen]");
      const pan = root.querySelector<HTMLElement>("[data-pan]");
      if (!screen || !pan) return;

      gsap.fromTo(
        pan,
        { y: 0 },
        {
          y: () => -Math.max(0, pan.offsetHeight - screen.clientHeight),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 75%",
            end: "bottom 25%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    });
  }, []);

  const image = (
    <div data-pan className="absolute left-0 top-0 w-full will-change-transform">
      <Image
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        sizes={device === "desktop" ? "(min-width: 1024px) 70vw, 92vw" : "(min-width: 1024px) 22vw, 60vw"}
        style={{ width: "100%", height: "auto" }}
        {...blurProps(shot.src)}
        onLoad={() => {
          registerGsap();
          ScrollTrigger.refresh();
        }}
      />
    </div>
  );

  return (
    <div ref={rootRef}>
      {device === "desktop" ? (
        <BrowserFrame domain={domain} ratio="16 / 10">
          {image}
        </BrowserFrame>
      ) : (
        <PhoneFrame>{image}</PhoneFrame>
      )}
    </div>
  );
}
