"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { runMedia, whenIntroReady } from "@/lib/animation-utils";
import { HANDOFF } from "@/lib/helmet-handoff";
import { siteConfig } from "@/lib/site";
import { buildContourSegments, CONTOUR_H, CONTOUR_W } from "@/lib/contours";

const HELMET_SRC = "/hero/helmet.webp";
const SKULL_SRC = "/hero/helmet-skull.webp";

/** Draws the contour lines onto a canvas once (cover-fit), so moving them later is only a transform. */
function paintContours(
  canvas: HTMLCanvasElement,
  segments: Float32Array,
  stroke: string,
  width: number,
) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const scale = Math.max(w / CONTOUR_W, h / CONTOUR_H);
  ctx.setTransform(
    dpr * scale,
    0,
    0,
    dpr * scale,
    ((w - CONTOUR_W * scale) / 2) * dpr,
    ((h - CONTOUR_H * scale) / 2) * dpr,
  );
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width / scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < segments.length; i += 4) {
    ctx.moveTo(segments[i], segments[i + 1]);
    ctx.lineTo(segments[i + 2], segments[i + 3]);
  }
  ctx.stroke();
}

/**
 * Home hero: the helmet in the centre, the name running across it as a giant marquee,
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
 *  - Name: a lime-green fill sweeps across it left to right every few seconds, then back to white.
 *  - Swipe to colour: moving the mouse or a finger across the helmet colours the strips under it.
 *  - Hint: after the intro the colour swipes partway in by itself and back out, every few seconds,
 *    until the first scroll.
 *  - Background: topographic contour lines that drift slowly; on fine pointers they follow the
 *    cursor a little and brighten around it.
 */

const SLICES = 14;
// Each band is a hair taller than 1/14 so neighbouring bands overlap and never show a seam.
const SLICE_H = 100 / SLICES + 0.2;
// Fixed per-slice jitter so the wipe looks hand-staggered but renders the same every time.
const JITTER = [
  0.08, 0.02, 0.11, 0.05, 0.0, 0.09, 0.04, 0.12, 0.01, 0.07, 0.03, 0.1, 0.06,
  0.0,
];

const GLOBE_R = 21;
const GLOBE_C = 24;

function Globe({
  meridiansRef,
}: {
  meridiansRef: React.RefObject<SVGGElement | null>;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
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
      rx < 0.15
        ? `M${GLOBE_C} ${top}V${bottom}`
        : `M${GLOBE_C} ${top}A${rx.toFixed(2)} ${GLOBE_R} 0 0 ${sweep} ${GLOBE_C} ${bottom}`,
    );
    path.setAttribute("opacity", Math.min(1, front * 3).toFixed(2));
  });
}

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const greenTrackRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const meridiansRef = useRef<SVGGElement>(null);
  const contoursRef = useRef<HTMLDivElement>(null);
  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const glowCanvasRef = useRef<HTMLCanvasElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  preload(HELMET_SRC, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const greenTrack = greenTrackRef.current;
    const portrait = portraitRef.current;
    const group = meridiansRef.current;
    const contours = contoursRef.current;
    const baseCanvas = baseCanvasRef.current;
    const glow = glowRef.current;
    const glowCanvas = glowCanvasRef.current;
    const tilt = tiltRef.current;
    if (
      !root ||
      !track ||
      !portrait ||
      !group ||
      !contours ||
      !baseCanvas ||
      !glow ||
      !glowCanvas ||
      !tilt
    )
      return;

    // Contour lines: generated on the client and painted once per size onto two canvases — a faint
    // one, and a bright one that only shows through a small spotlight that follows the cursor.
    // Moving either afterwards is a pure transform (no repaint), which keeps desktop at 60 fps.
    // Generated when the browser is idle, so it never delays the first paint of the page.
    let segments: Float32Array | null = null;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const paint = () => {
      root.style.setProperty("--hero-w", `${root.clientWidth}px`);
      root.style.setProperty("--hero-h-px", `${root.clientHeight}px`);
      if (!segments) return;
      paintContours(baseCanvas, segments, "rgba(255,255,255,0.11)", 1.1);
      // lime-green copy, seen only through the moving highlight
      paintContours(glowCanvas, segments, "rgba(210,255,0,0.8)", 1.4);
    };
    const generate = () => {
      segments = buildContourSegments();
      paint();
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(generate, { timeout: 1500 })
      : window.setTimeout(generate, 300);
    const resizeObserver = new ResizeObserver(paint);
    resizeObserver.observe(root);

    const paths = Array.from({ length: 12 }, () =>
      group.appendChild(
        document.createElementNS("http://www.w3.org/2000/svg", "path"),
      ),
    );
    drawGlobe(paths, 0.35);

    const cleanupMedia = runMedia(root, (c) => {
      const intro = root.querySelectorAll("[data-hero-intro]");
      const slices = gsap.utils.toArray<HTMLElement>(
        "[data-colour-slice]",
        root,
      );

      // The automatic swipe loops while the page sits at the top; scrolling takes over, and it
      // starts again a moment after coming back to the top.
      let peek: gsap.core.Timeline | null = null;
      let introDone = false;
      let restart: gsap.core.Tween | null = null;
      const dismiss = () => {
        if (window.scrollY >= 8) {
          restart?.kill();
          restart = null;
          peek?.kill();
          peek = null;
        } else if (introDone && !peek && !restart) {
          restart = gsap.delayedCall(1.2, () => {
            restart = null;
            startPeek();
          });
        }
      };
      window.addEventListener("scroll", dismiss, { passive: true });

      if (c.reduce) {
        gsap.set([portrait, intro], { autoAlpha: 1, y: 0, yPercent: 0 });
        gsap.set(slices, { clipPath: "inset(0% 0% 0% 0%)" });
        return () => window.removeEventListener("scroll", dismiss);
      }

      // Two helmets: the hero holds still while the Venom helmet slides out and the skull helmet
      // slides in (black and white), then the skull helmet colours in, slice by slice.
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * HANDOFF.pin),
        pin: true,
        refreshPriority: 10,
        invalidateOnRefresh: true,
      });
      const view = root.querySelector<HTMLElement>(".hero-helmet-view");
      const skullView = root.querySelector<HTMLElement>(".hero-skull-view");
      const skullSlices = gsap.utils.toArray<HTMLElement>("[data-skull-slice]", root);
      const at = (v: number) => () => Math.round(window.innerHeight * v);
      if (view && skullView) {
        gsap.set(skullView, { autoAlpha: 0 });
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { start: at(HANDOFF.swapStart), end: at(HANDOFF.swapEnd), scrub: 0.5, invalidateOnRefresh: true },
          })
          .fromTo(view, { x: 0, rotate: 0 }, { x: () => window.innerWidth * 0.9, rotate: 38, ease: "power2.in", duration: 0.6 }, 0)
          .fromTo(
            skullView,
            { x: () => -window.innerWidth * 0.9, rotate: -38, autoAlpha: 1 },
            { x: 0, rotate: 0, ease: "power2.out", duration: 0.6 },
            0.4,
          );
        const skullWipe = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { start: at(HANDOFF.colourStart), end: at(HANDOFF.colourEnd), scrub: 0.6, invalidateOnRefresh: true },
        });
        skullSlices.forEach((slice, i) => {
          const fromLeft = i % 2 === 0;
          skullWipe.fromTo(
            slice,
            { clipPath: fromLeft ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55 },
            (i / SLICES) * 0.35 + JITTER[i % JITTER.length],
          );
        });
      }

      // Black and white -> colour, slice by slice, alternating sides. Plays by itself as soon as
      // the helmet appears (half a second), not on scroll.
      const wipe = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.inOut" },
      });
      Array.from({ length: SLICES }, (_, i) => {
        const fromLeft = i % 2 === 0;
        wipe.fromTo(
          root.querySelectorAll(`[data-colour-slice="${i}"]`),
          {
            clipPath: fromLeft
              ? "inset(0% 100% 0% 0%)"
              : "inset(0% 0% 0% 100%)",
          },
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
        .to(intro, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.25)
        .to(wipe, { progress: 1, duration: 0.5, ease: "none" }, 0.2);
      // (The old colour "peek" loop is gone: the helmet is already in colour.)
      function startPeek() {
        introDone = true;
      }
      const fine = finePointer;

      // Swipe to colour: moving the mouse (or dragging a finger) across the helmet wipes colour in
      // on the strips under the pointer, from the side the swipe came from; each strip slides back
      // to black and white a moment after the swipe. Its own set of strips, so it never fights
      // the scroll-linked wipe. The automatic loop pauses while someone is swiping.
      const swipeSlices = gsap.utils.toArray<HTMLElement>(
        "[data-swipe-slice]",
        root,
      );
      const revealed: (1 | -1 | 0)[] = swipeSlices.map(() => 0);
      const hideTimers: (gsap.core.Tween | null)[] = swipeSlices.map(
        () => null,
      );
      const reveal = (i: number, dir: 1 | -1, delay: number) => {
        const el = swipeSlices[i];
        if (!el) return;
        if (!revealed[i]) {
          revealed[i] = dir;
          gsap.fromTo(
            el,
            {
              clipPath:
                dir > 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)",
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.5,
              delay,
              ease: "power3.out",
              overwrite: true,
            },
          );
        }
        hideTimers[i]?.kill();
        hideTimers[i] = gsap.delayedCall(1.5 + delay, () => {
          const d = revealed[i] || 1;
          revealed[i] = 0;
          gsap.to(el, {
            clipPath: d > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
            duration: 0.7,
            ease: "power2.inOut",
            overwrite: true,
          });
        });
      };
      let lastPX: number | null = null;
      const onSwipe = (e: PointerEvent) => {
        const dx = lastPX === null ? 0 : e.clientX - lastPX;
        lastPX = e.clientX;
        if (Math.abs(dx) < 2) return;
        const rect = tilt.getBoundingClientRect();
        const row = Math.floor(((e.clientY - rect.top) / rect.height) * SLICES);
        if (row < -1 || row > SLICES) return;
        const dir: 1 | -1 = dx > 0 ? 1 : -1;
        reveal(row, dir, 0);
        reveal(row - 1, dir, 0.06);
        reveal(row + 1, dir, 0.06);
        // hold the automatic loop while the visitor is playing with it
        if (peek) {
          peek.kill();
          peek = null;
          if (window.scrollY < 8)
            gsap.to(wipe, { progress: 0, duration: 0.5, ease: "power2.out" });
        }
        restart?.kill();
        restart = gsap.delayedCall(3.5, () => {
          restart = null;
          startPeek();
        });
      };
      const onLeave = () => {
        lastPX = null;
      };
      portrait.addEventListener("pointermove", onSwipe, { passive: true });
      portrait.addEventListener("pointerleave", onLeave);
      portrait.addEventListener("pointerup", onLeave);

      const stopWaiting = whenIntroReady(() => {
        entrance.play();
        gsap.delayedCall(1.1, startPeek);
      });

      // Marquee, portrait parallax and globe share one ticker; paused while the hero is off screen.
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
      let gx = -9999;
      let gy = -9999;

      const onPointer = (e: PointerEvent) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
        gx = e.clientX;
        gy = e.clientY;
      };
      if (fine)
        window.addEventListener("pointermove", onPointer, { passive: true });

      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        // pause the green sweep (a CSS animation) while the hero is off screen
        root.classList.toggle("hero-offscreen", !visible);
      });
      observer.observe(root);

      // Sizes the ticker needs, measured only when the layout changes — never inside the frame
      // loop, where reading layout after the previous frame's style writes forces a synchronous
      // reflow on every frame.
      let heroH = 1;
      let heroW = 1;
      let heroTop = 0;
      let half = 0;
      let glowR = 0;
      const measure = () => {
        heroH = Math.max(1, root.offsetHeight);
        heroW = root.offsetWidth;
        heroTop = root.getBoundingClientRect().top + window.scrollY;
        half = track.scrollWidth / 2;
        glowR = glow.offsetWidth / 2;
      };
      measure();
      const sizeObserver = new ResizeObserver(measure);
      sizeObserver.observe(root);
      sizeObserver.observe(track);
      let globeFrame = 0;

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

        x += dir * (0.045 + boost * 0.02) * dt * (window.innerWidth / 1000);
        if (half > 0) {
          if (x <= -half) x += half;
          if (x > 0) x -= half;
        }
        const shift = `translate3d(${x.toFixed(2)}px,0,0)`;
        track.style.transform = shift;
        // the green copy moves in lockstep so the sweep lines up letter for letter
        if (greenTrack) greenTrack.style.transform = shift;

        px += (mx - px) * 0.06;
        py += (my - py) * 0.06;
        const leave = Math.min(1, y / heroH);
        const float = Math.sin(_time * 1.1) * 8;
        portrait.style.translate = `${(px * 18).toFixed(2)}px calc(${(leave * 12 + py * 6).toFixed(2)}% + ${float.toFixed(1)}px)`;
        tilt.style.transform = `rotateY(${(px * 16).toFixed(2)}deg) rotateX(${(-py * 8).toFixed(2)}deg)`;

        spin = (spin + dt * 0.00045) % (Math.PI * 2); // about one turn every 14 s
        // the globe is small: 30 redraws a second look identical and halve its cost
        if ((globeFrame = (globeFrame + 1) % 2) === 0) drawGlobe(paths, spin);

        // Contours: slow drift plus a little cursor parallax.
        drift += dt * 0.00012;
        const cx = Math.sin(drift) * 22 - px * 30;
        const cy = Math.cos(drift * 0.8) * 14 - py * 20 - leave * 40;
        contours.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(1.08)`;
        // Green highlight: follows the cursor once it moves; until then (and always on touch
        // screens) it drifts slowly around behind the helmet.
        let hx: number;
        let hy: number;
        if (fine && gx > -9999) {
          hx = gx;
          hy = gy - (heroTop - y);
        } else {
          hx = heroW * (0.5 + 0.3 * Math.sin(_time * 0.37));
          hy = heroH * (0.42 + 0.18 * Math.sin(_time * 0.53 + 1.2));
        }
        // highlight position inside the (shifted, scaled) contour layer
        const lx = (hx - heroW / 2 - cx) / 1.08 + heroW / 2;
        const ly = (hy - heroH / 2 - cy) / 1.08 + heroH / 2;
        const r = glowR;
        glow.style.transform = `translate3d(${(lx - r).toFixed(1)}px,${(ly - r).toFixed(1)}px,0)`;
        glowCanvas.style.transform = `translate3d(${(r - lx).toFixed(1)}px,${(r - ly).toFixed(1)}px,0)`;
      };
      gsap.ticker.add(tick);

      return () => {
        stopWaiting();
        gsap.killTweensOf(startPeek);
        peek?.kill();
        restart?.kill();
        hideTimers.forEach((t) => t?.kill());
        portrait.removeEventListener("pointermove", onSwipe);
        portrait.removeEventListener("pointerleave", onLeave);
        portrait.removeEventListener("pointerup", onLeave);
        window.removeEventListener("scroll", dismiss);
        gsap.ticker.remove(tick);
        observer.disconnect();
        sizeObserver.disconnect();
        window.removeEventListener("pointermove", onPointer);
        track.style.transform = "";
        if (greenTrack) greenTrack.style.transform = "";
        portrait.style.translate = "";
        tilt.style.transform = "";
        contours.style.transform = "";
      };
    });

    return () => {
      cleanupMedia();
      resizeObserver.disconnect();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      paths.forEach((p) => p.remove());
    };
  }, []);

  const name = `${siteConfig.name} —`;

  return (
    <section
      ref={rootRef}
      aria-label="Introduction"
      className="hero-v2 relative overflow-hidden"
    >
      <h1 className="sr-only">
        {siteConfig.name} — {siteConfig.hero.headline} {siteConfig.hero.support}
      </h1>

      {/* Background contour lines (faint everywhere, brighter around the cursor) */}
      <div aria-hidden="true" className="hero-contours-wrap">
        <div ref={contoursRef} className="hero-contours">
          <canvas ref={baseCanvasRef} className="hero-contours-canvas" />
          <div ref={glowRef} className="hero-contours-glow">
            <canvas ref={glowCanvasRef} className="hero-contours-glow-canvas" />
          </div>
        </div>
      </div>

      {/* Helmet: black and white underneath, colour wiped in by slices; single shot */}
      <div
        ref={portraitRef}
        className="hero-helmet"
        role="img"
        aria-label={`${siteConfig.name}'s racing helmet`}
      >
        <div className="hero-helmet-light" aria-hidden="true" />
        <div ref={tiltRef} className="hero-helmet-tilt">
          <div
            className="hero-helmet-view"
            style={{ "--helmet": `url(${HELMET_SRC})` } as React.CSSProperties}
          >
            <div className="hero-helmet-img hero-bw" />
            {Array.from({ length: SLICES }, (_, i) => (
              <div
                key={i}
                data-colour-slice={i}
                className="hero-slice"
                style={{ top: `${(i * 100) / SLICES}%`, height: `${SLICE_H}%` }}
              >
                {/* the full helmet, shifted so this slice shows its own band */}
                <div
                  className="hero-helmet-img"
                  style={{
                    top: `${(-((i * 100) / SLICES) / SLICE_H) * 100}%`,
                    height: `${(100 * 100) / SLICE_H}%`,
                  }}
                />
              </div>
            ))}
            {/* swipe-to-colour strips (pointer / finger), above the scroll strips */}
            {Array.from({ length: SLICES }, (_, i) => (
              <div
                key={`s${i}`}
                data-swipe-slice={i}
                className="hero-slice"
                style={{ top: `${(i * 100) / SLICES}%`, height: `${SLICE_H}%` }}
              >
                <div
                  className="hero-helmet-img"
                  style={{
                    top: `${(-((i * 100) / SLICES) / SLICE_H) * 100}%`,
                    height: `${(100 * 100) / SLICE_H}%`,
                  }}
                />
              </div>
            ))}
          </div>
          {/* second (skull) helmet: slides in as the Venom helmet slides out, then colours in */}
          <div
            className="hero-skull-view"
            style={{ "--helmet": `url(${SKULL_SRC})` } as React.CSSProperties}
            aria-hidden="true"
          >
            <div className="hero-helmet-img hero-bw" />
            {Array.from({ length: SLICES }, (_, i) => (
              <div
                key={`k${i}`}
                data-skull-slice={i}
                className="hero-slice"
                style={{ top: `${(i * 100) / SLICES}%`, height: `${SLICE_H}%` }}
              >
                <div
                  className="hero-helmet-img"
                  style={{
                    top: `${(-((i * 100) / SLICES) / SLICE_H) * 100}%`,
                    height: `${(100 * 100) / SLICE_H}%`,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Giant name marquee, passing behind the helmet */}
      <div className="hero-marquee" aria-hidden="true">
        <div ref={trackRef} className="hero-marquee-track">
          <span>{name}</span>
          <span>{name}</span>
        </div>
      </div>
      {/* Lime-green copy of the name on top, revealed by a sweep every few seconds */}
      <div className="hero-marquee hero-marquee-green" aria-hidden="true">
        <div ref={greenTrackRef} className="hero-marquee-track">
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
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="M5 5l14 14M19 8v11H8" />
        </svg>
        {siteConfig.role.split(" & ")[0]}
        <br />& {siteConfig.role.split(" & ")[1]}
      </p>
    </section>
  );
}
