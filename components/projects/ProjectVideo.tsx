"use client";

import { useEffect, useRef } from "react";
import type { ProjectVideo as ProjectVideoData } from "@/lib/projects";
import { MQ } from "@/lib/animation-utils";

interface ProjectVideoProps {
  video: ProjectVideoData;
  /** Solid colour laid over the footage so the project's palette stays in charge. */
  tint: string;
  /** Tint opacity: higher = calmer footage. */
  tintOpacity?: number;
}

type NetworkInformation = { saveData?: boolean };

/**
 * Cinematic backdrop clip. Muted, looped, inline (iOS-safe), decorative.
 *  - Nothing downloads until the clip is within ~20% of the viewport (preload="none").
 *  - Plays only while visible, pauses when scrolled away.
 *  - Phones get the lighter clip.
 *  - Reduced motion or Data Saver: poster image only, no video download.
 *  - If the file is missing or fails, it stays invisible and the original design shows through.
 */
export default function ProjectVideo({ video, tint, tintOpacity = 0.72 }: ProjectVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    if (window.matchMedia(MQ.reduce).matches || connection?.saveData) {
      el.poster = video.poster;
      el.style.opacity = "1";
      return;
    }

    let loaded = false;
    const onPlaying = () => {
      el.style.opacity = "1";
    };
    el.addEventListener("playing", onPlaying);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!loaded) {
            loaded = true;
            el.poster = video.poster;
            el.src = window.matchMedia("(max-width: 767px)").matches ? video.mobileSrc : video.src;
            el.load();
          }
          void el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "20% 0px" },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      el.removeEventListener("playing", onPlaying);
      el.pause();
      el.removeAttribute("src");
      el.load();
    };
  }, [video]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        disablePictureInPicture
        className="h-full w-full object-cover transition-opacity duration-700"
        style={{ opacity: 0 }}
      />
      <div className="absolute inset-0" style={{ backgroundColor: tint, opacity: tintOpacity }} />
    </div>
  );
}
