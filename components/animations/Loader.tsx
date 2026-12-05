"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MQ, markIntroReady, registerGsap } from "@/lib/animation-utils";
import { siteConfig } from "@/lib/site";

/** Native scripts, never transliterations. `lang` selects the right glyph shaping and font. */
const GREETINGS = [
  { lang: "en", text: "Hello" },
  { lang: "hi", text: "नमस्ते" },
  { lang: "kn", text: "ನಮಸ್ಕಾರ" },
  { lang: "te", text: "నమస్కారం" },
  { lang: "ta", text: "வணக்கம்" },
] as const;

const STORAGE_KEY = "nd-loader";
const STEP = 0.36; // seconds between greetings

/**
 * Cinematic loader — shown once per browser session, never between internal pages.
 * The html[data-loader] flag is set by an inline script in <head> before first paint,
 * so returning visitors never see a flash. About 2.9s end to end; it waits on nothing
 * except the regional fonts (capped at 1s), then hands off to the curved curtain.
 */
export default function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const html = document.documentElement;

    if (html.dataset.loader !== "show" || window.matchMedia(MQ.reduce).matches) {
      html.dataset.loader = "done";
      markIntroReady();
      return;
    }

    registerGsap();
    let cancelled = false;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>("[data-greeting]", root);
      const counter = root.querySelector<HTMLElement>("[data-counter]");
      const content = root.querySelector<HTMLElement>("[data-loader-content]");
      const progress = { value: 0 };
      const last = words.length - 1;

      gsap.set(words, { yPercent: 105, opacity: 0 });

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          root.style.display = "none";
          try {
            sessionStorage.setItem(STORAGE_KEY, "1");
          } catch {
            /* storage unavailable */
          }
        },
      });

      const wordsEnd = 0.1 + last * STEP + 0.6; // the final greeting has landed
      tl.to(progress, {
        value: 100,
        duration: wordsEnd,
        ease: "power2.inOut",
        onUpdate: () => {
          if (counter) counter.textContent = String(Math.round(progress.value)).padStart(3, "0");
        },
      });

      // Each greeting rises into the mask while the previous one lifts out and fades.
      words.forEach((word, i) => {
        const at = 0.1 + i * STEP;
        tl.to(word, { yPercent: 0, opacity: 1, duration: 0.6, ease: "expo.out" }, at);
        if (i < last) {
          tl.to(
            word,
            { yPercent: -105, opacity: 0, duration: 0.42, ease: "power3.in" },
            at + STEP - 0.06,
          );
        }
      });

      tl.to(content, { opacity: 0, y: -30, duration: 0.35, ease: "power2.in" }, wordsEnd + 0.1)
        .add(() => {
          html.dataset.loader = "done";
        }, wordsEnd + 0.15)
        .to(root, { y: "-116vh", duration: 0.8, ease: "power4.inOut" }, wordsEnd + 0.15)
        .add(() => markIntroReady(), wordsEnd + 0.5);

      // Wait (max 1s) for the regional faces so no greeting ever flashes in a fallback font.
      const loads = words.map((w) =>
        document.fonts
          ? document.fonts.load(`500 64px ${getComputedStyle(w).fontFamily}`, w.textContent ?? "")
          : Promise.resolve([]),
      );
      Promise.race([
        Promise.allSettled(loads),
        new Promise((r) => setTimeout(r, 1000)),
      ]).then(() => {
        if (!cancelled) tl.play();
      });
    }, root);

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="loader curtain z-[100] text-paper"
      role="status"
      aria-label="Loading"
    >
      <div data-loader-content className="absolute inset-0 flex flex-col justify-between p-gutter">
        <div className="eyebrow flex flex-wrap items-center gap-x-3 text-mute">
          <span>{siteConfig.brand}</span>
          <span aria-hidden="true">—</span>
          <span>{siteConfig.location}</span>
        </div>

        <div className="loader-stage">
          {GREETINGS.map(({ lang, text }) => (
            <span key={lang} data-greeting lang={lang} aria-hidden="true" className="loader-word">
              {text}
            </span>
          ))}
        </div>

        <div className="flex items-end justify-between gap-6">
          <span
            data-counter
            className="text-[clamp(2.5rem,7vw,7rem)] font-medium leading-none tracking-[-0.04em] tabular-nums"
          >
            000
          </span>
          <span className="eyebrow pb-2 pl-2 text-mute">Portfolio</span>
        </div>
      </div>
    </div>
  );
}
