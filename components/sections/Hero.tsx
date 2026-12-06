"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { runMedia, whenIntroReady } from "@/lib/animation-utils";
import { siteConfig } from "@/lib/site";

/**
 * Home hero: full-height portrait in the centre, the name running across it as a giant marquee,
 * the role and location around it. No visible headline — the h1 stays for search engines and
 * screen readers.
 *
 * Motion (skipped with reduced motion):
 *  - Intro (after the page loader): portrait rises in, text fades up.
 *  - Marquee drifts constantly; scrolling speeds it up and its direction follows the scroll.
 *  - Portrait: slight cursor parallax (fine pointers) and sinks a little as the hero scrolls away.
 *  - Globe: real wireframe rotation (orthographic meridians, front half only).
 */

const GLOBE_R = 21;
const GLOBE_C = 24;

function Globe({ meridiansRef }: { meridiansRef: React.RefObject<SVGGElement | null> }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx={GLOBE_C} cy={GLOBE_C} r={GLOBE_R} />
      <path d="M3 24h42M5.2 14.5h37.6M5.2 33.5h37.6" />
      <g ref={meridiansRef} />
    </svg>
  );
}

/** Draws 12 half-meridians, 30° apart, rotated by `spin` radians; only the visible half is drawn. */
function drawGlobe(paths: SVGPathElement[], spin: number) {
  paths.forEach((path, i) => {
    const lon = spin + (i * Math.PI) / 6;
    const front = Math.cos(lon);
    if (front <= 0) {
      path.setAttribute("d", "");
      return;
    }
    const rx = Math.abs(Math.sin(lon)) * GLOBE_R;
    const sweep = Math.sin(lon) > 0 ? 1 : 0;
    const top = GLOBE_C - GLOBE_R;
    const bottom = GLOBE_C + GLOBE_R;
    path.setAttribute(
      "d",
      rx < 0.15 ? `M${GLOBE_C} ${top}V${bottom}` : `M${GLOBE_C} ${top}A${rx.toFixed(2)} ${GLOBE_R} 0 0 ${sweep} ${GLOBE_C} ${bottom}`,
    );
    path.setAttribute("opacity", Math.min(1, front * 3).toFixed(2));
  });
}

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const meridiansRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const portrait = portraitRef.current;
    const group = meridiansRef.current;
    if (!root || !track || !portrait || !group) return;

    const paths = Array.from({ length: 12 }, () =>
      group.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path")),
    );
    drawGlobe(paths, 0.35);

    const cleanupMedia = runMedia(root, (c) => {
      const intro = root.querySelectorAll("[data-hero-intro]");
      if (c.reduce) {
        gsap.set([portrait, intro], { autoAlpha: 1, y: 0, yPercent: 0 });
        return;
      }

      // Intro, once the page loader has lifted.
      gsap.set(portrait, { autoAlpha: 0, yPercent: 6 });
      gsap.set(intro, { autoAlpha: 0, y: 24 });
      const entrance = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .to(portrait, { autoAlpha: 1, yPercent: 0, duration: 1.6 }, 0)
        .to(intro, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.25);
      const stopWaiting = whenIntroReady(() => entrance.play());

      // Marquee, portrait parallax and globe share one ticker; paused while the hero is off screen.
      const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      let x = 0;
      let dir = -1;
      let boost = 0;
      let lastY = window.scrollY;
      let spin = 0.35;
      let mx = 0;
      let my = 0;
      let px = 0;
      let py = 0;
      let visible = true;

      const onPointer = (e: PointerEvent) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
      };
      if (fine) window.addEventListener("pointermove", onPointer, { passive: true });

      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      observer.observe(root);

      const tick = (_time: number, deltaTime: number) => {
        const y = window.scrollY;
        const dy = y - lastY;
        lastY = y;
        if (!visible) return;
        const dt = Math.min(64, deltaTime);

        if (dy !== 0) {
          dir = dy > 0 ? -1 : 1;
          boost = Math.min(18, boost + Math.abs(dy) * 0.25);
        }
        boost *= 0.92;

        const half = track.scrollWidth / 2;
        x += dir * (0.045 + boost * 0.02) * dt * (window.innerWidth / 1000);
        if (half > 0) {
          if (x <= -half) x += half;
          if (x > 0) x -= half;
        }
        track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;

        px += (mx - px) * 0.06;
        py += (my - py) * 0.06;
        const leave = Math.min(1, y / Math.max(1, root.offsetHeight));
        portrait.style.translate = `${(px * 18).toFixed(2)}px ${(leave * 12 + py * 6).toFixed(2)}%`;

        spin = (spin + dt * 0.00045) % (Math.PI * 2); // about one turn every 14 s
        drawGlobe(paths, spin);
      };
      gsap.ticker.add(tick);

      return () => {
        stopWaiting();
        gsap.ticker.remove(tick);
        observer.disconnect();
        window.removeEventListener("pointermove", onPointer);
        track.style.transform = "";
        portrait.style.translate = "";
      };
    });

    return () => {
      cleanupMedia();
      paths.forEach((p) => p.remove());
    };
  }, []);

  const name = `${siteConfig.name} —`;

  return (
    <section ref={rootRef} aria-label="Introduction" className="hero-v2 relative overflow-hidden">
      <h1 className="sr-only">
        {siteConfig.name} — {siteConfig.hero.headline} {siteConfig.hero.support}
      </h1>

      {/* Portrait: centred, standing on the bottom edge */}
      <div ref={portraitRef} className="hero-portrait">
        <Image
          src="/hero/nikhil.webp"
          alt={`${siteConfig.name}, ${siteConfig.role}`}
          fill
          priority
          sizes="(min-width: 1024px) 60vw, (min-width: 640px) 90vw, 170vw"
          className="object-contain object-bottom"
          draggable={false}
        />
      </div>

      {/* Giant name marquee, in front of the portrait */}
      <div className="hero-marquee" aria-hidden="true">
        <div ref={trackRef} className="hero-marquee-track">
          <span>{name}</span>
          <span>{name}</span>
        </div>
      </div>

      {/* Location: globe on phones, tab with text on desktop */}
      <div data-hero-intro className="hero-loc">
        <span className="hero-loc-text">
          Located
          <br />
          in {siteConfig.location.split(",")[0]},
          <br />
          {siteConfig.location.split(",")[1]?.trim()}
        </span>
        <span className="hero-globe">
          <Globe meridiansRef={meridiansRef} />
        </span>
      </div>

      {/* Role */}
      <p data-hero-intro className="hero-role">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M5 5l14 14M19 8v11H8" />
        </svg>
        {siteConfig.role.split(" & ")[0]}
        <br />& {siteConfig.role.split(" & ")[1]}
      </p>
    </section>
  );
}
