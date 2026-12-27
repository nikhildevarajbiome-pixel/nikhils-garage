"use client";

import { useEffect, useState } from "react";
import type { RefObject } from "react";

/**
 * Turns true (once) when the element comes within `margin` of the viewport. Used to hold back
 * images that must load together, ahead of time, but not during the first page load.
 * With `media`, it stays false on devices that don't match.
 */
export function useNearViewport(ref: RefObject<Element | null>, margin: string, media?: string): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const query = media ? window.matchMedia(media) : null;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && (!query || query.matches)) setNear(true);
      },
      { rootMargin: `${margin} 0px` },
    );
    observer.observe(el);

    // Re-check if the window grows into the matching layout.
    const recheck = () => {
      observer.unobserve(el);
      observer.observe(el);
    };
    query?.addEventListener("change", recheck);
    return () => {
      observer.disconnect();
      query?.removeEventListener("change", recheck);
    };
  }, [ref, margin, media, near]);

  return near;
}
