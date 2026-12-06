"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { runMedia, whenIntroReady } from "@/lib/animation-utils";
import { siteConfig } from "@/lib/site";
import { buildContours, CONTOUR_H, CONTOUR_W } from "@/lib/contours";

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
 *  - Colour on scroll: the portrait starts black and white; scrolling wipes colour in through
 *    horizontal slices from alternating sides (staggered), and back out when scrolling up.
 *    With reduced motion it is a plain scroll-linked cross-fade.
 *  - Hint: after the intro the colour peeks in by itself and slides back, and a swipe/scroll cue
 *    shows until the first scroll.
 *  - Background: topographic contour lines that drift slowly; on fine pointers they follow the
 *    cursor a little and brighten around it.
 */

const SLICES = 14;
// Each band is a hair taller than 1/14 so neighbouring bands overlap and never show a seam.
const SLICE_H = 100 / SLICES + 0.2;
// Fixed per-slice jitter so the wipe looks hand-staggered but renders the same every time.
const JITTER = [0.08, 0.02, 0.11, 0.05, 0.0, 0.09, 0.04, 0.12, 0.01, 0.07, 0.03, 0.1, 0.06, 0.0];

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
  const contoursRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const portrait = portraitRef.current;
    const group = meridiansRef.current;
    const contours = contoursRef.current;
    const hint = hintRef.current;
    if (!root || !track || !portrait || !group || !contours || !hint) return;

    // Contour lines: generated on the client (keeps them out of the HTML), drawn twice — a faint
    // layer and a bright layer that only shows around the cursor.
    const lines = buildContours();
    contours.querySelectorAll("g").forEach((g) => {
      g.innerHTML = lines.map((d) => `<path d="${d}"/>`).join("");
    });

    const paths = Array.from({ length: 12 }, () =>
      group.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path")),
    );
    drawGlobe(paths, 0.35);

    const cleanupMedia = runMedia(root, (c) => {
      const intro = root.querySelectorAll("[data-hero-intro]");
      const slices = gsap.utils.toArray<HTMLElement>("[data-colour-slice]", root);
      const colourTrigger = { trigger: root, start: "top top", end: "+=65%", scrub: c.reduce ? true : 0.6 };

      // The cue goes away for good on the first scroll.
      let hintTween: gsap.core.Tween | null = null;
      let peek: gsap.core.Timeline | null = null;
      const dismiss = () => {
        if (window.scrollY < 8) return;
        window.removeEventListener("scroll", dismiss);
        peek?.kill();
        hintTween?.kill();
        gsap.to(hint, { autoAlpha: 0, y: 12, duration: 0.4, ease: "power2.out" });
      };
      gsap.set(hint, { autoAlpha: 0, y: 12 });
      if (window.scrollY < 8) window.addEventListener("scroll", dismiss, { passive: true });

      if (c.reduce) {
        gsap.set([portrait, intro], { autoAlpha: 1, y: 0, yPercent: 0 });
        gsap.set(slices, { clipPath: "inset(0% 0% 0% 0%)", opacity: 0 });
        gsap.to(slices, { opacity: 1, ease: "none", scrollTrigger: colourTrigger });
        if (window.scrollY < 8) gsap.set(hint, { autoAlpha: 1, y: 0 });
        return () => window.removeEventListener("scroll", dismiss);
      }

      // Black and white -> colour, slice by slice, alternating sides.
      const wipe = gsap.timeline({ scrollTrigger: colourTrigger, defaults: { ease: "power2.inOut" } });
      slices.forEach((slice, i) => {
        const fromLeft = i % 2 === 0;
        wipe.fromTo(
          slice,
          { clipPath: fromLeft ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55 },
          (i / SLICES) * 0.35 + JITTER[i % JITTER.length],
        );
      });

      // Intro, once the page loader has lifted.
      gsap.set(portrait, { autoAlpha: 0, yPercent: 6 });
      gsap.set(intro, { autoAlpha: 0, y: 24 });
      const entrance = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .to(portrait, { autoAlpha: 1, yPercent: 0, duration: 1.6 }, 0)
        .to(intro, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.25);
      // Peek: once the portrait is in, colour swipes partway in by itself and back out, so
      // visitors see there is something to scroll for. Any scroll cancels it and takes over.
      const startPeek = () => {
        if (window.scrollY >= 8) return;
        peek = gsap
          .timeline()
          .to(wipe, { progress: 0.5, duration: 1.3, ease: "power2.inOut" })
          .to(wipe, { progress: 0, duration: 1.1, ease: "power2.inOut" }, "+=0.45");
        hintTween = gsap.to(hint, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", delay: 0.6 });
      };
      const stopWaiting = whenIntroReady(() => {
        entrance.play();
        gsap.delayedCall(1.1, startPeek);
      });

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
      let drift = 0;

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

        // Contours: slow drift plus a little cursor parallax; the bright layer follows the cursor.
        drift += dt * 0.00012;
        const cx = Math.sin(drift) * 22 - px * 30;
        const cy = Math.cos(drift * 0.8) * 14 - py * 20 - leave * 40;
        contours.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(1.08)`;
        if (fine) {
          contours.style.setProperty("--cx", `${((mx + 0.5) * 100 - (cx / window.innerWidth) * 100).toFixed(2)}%`);
          contours.style.setProperty("--cy", `${((my + 0.5) * 100 - (cy / window.innerHeight) * 100).toFixed(2)}%`);
        }
      };
      gsap.ticker.add(tick);

      return () => {
        stopWaiting();
        gsap.killTweensOf(startPeek);
        peek?.kill();
        window.removeEventListener("scroll", dismiss);
        gsap.ticker.remove(tick);
        observer.disconnect();
        window.removeEventListener("pointermove", onPointer);
        track.style.transform = "";
        portrait.style.translate = "";
        contours.style.transform = "";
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

      {/* Background contour lines (faint everywhere, brighter around the cursor) */}
      <div aria-hidden="true" className="hero-contours-wrap">
        <div ref={contoursRef} className="hero-contours">
          <svg viewBox={`0 0 ${CONTOUR_W} ${CONTOUR_H}`} preserveAspectRatio="xMidYMid slice">
            <g />
          </svg>
          <svg className="hero-contours-glow" viewBox={`0 0 ${CONTOUR_W} ${CONTOUR_H}`} preserveAspectRatio="xMidYMid slice">
            <g />
          </svg>
        </div>
      </div>

      {/* Portrait: centred, standing on the bottom edge. Black and white underneath, colour in slices on top. */}
      <div ref={portraitRef} className="hero-portrait">
        <Image
          src="/hero/nikhil.webp"
          alt={`${siteConfig.name}, ${siteConfig.role}`}
          fill
          priority
          sizes="(min-width: 1024px) 60vw, (min-width: 640px) 90vw, 170vw"
          className="hero-bw object-contain object-bottom"
          draggable={false}
        />
        {Array.from({ length: SLICES }, (_, i) => (
          <div
            key={i}
            data-colour-slice
            aria-hidden="true"
            className="hero-slice"
            style={{ top: `${(i * 100) / SLICES}%`, height: `${SLICE_H}%` }}
          >
            {/* the full portrait, shifted so this slice shows its own band */}
            <div
              className="hero-slice-img"
              style={{ top: `${(-((i * 100) / SLICES) / SLICE_H) * 100}%`, height: `${(100 * 100) / SLICE_H}%` }}
            >
              <Image
                src="/hero/nikhil.webp"
                alt=""
                fill
                sizes="(min-width: 1024px) 60vw, (min-width: 640px) 90vw, 170vw"
                className="object-contain object-bottom"
                draggable={false}
              />
            </div>
          </div>
        ))}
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

      {/* Cue: a swiping hand on touch screens, a mouse wheel with a pointer */}
      <div ref={hintRef} className="hero-hint" aria-hidden="true">
        <svg className="hero-hint-hand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 11.5V4.75a1.5 1.5 0 0 1 3 0v5.75M12 9.75a1.5 1.5 0 0 1 3 0v1.5M15 10.75a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.7a5 5 0 0 1-4.1-2.15l-2.6-3.7a1.5 1.5 0 0 1 2.35-1.85L9 15" />
        </svg>
        <svg className="hero-hint-mouse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <rect x="6" y="2.5" width="12" height="19" rx="6" />
          <path className="hero-hint-wheel" d="M12 7v3" />
        </svg>
        <span>
          <span className="hero-hint-touch">Swipe up for colour</span>
          <span className="hero-hint-fine">Scroll for colour</span>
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
