"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitText from "@/components/animations/SplitText";
import MagneticButton from "@/components/ui/MagneticButton";
import TransitionLink from "@/components/ui/TransitionLink";
import { BrowserFrame } from "@/components/projects/DeviceFrames";
import { useNearViewport } from "@/lib/use-near-viewport";
import { runMedia } from "@/lib/animation-utils";
import { formatIndex } from "@/lib/projects";
import type { Project } from "@/lib/projects";

/**
 * Horizontal gallery of all projects.
 * The section pins and vertical scroll drives the track sideways until the last card reaches the
 * right-hand gutter, holds briefly, then releases. Images parallax inside their frames via
 * containerAnimation. Without motion: a native touch-scrolling, snap-aligned strip.
 */
export default function HorizontalGallery({ projects }: { projects: Project[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  // All cards load together shortly before the gallery arrives (not on page load), so none pop in sideways.
  const near = useNearViewport(rootRef, "1600px");

  useEffect(() => {
    const root = rootRef.current;
    const runway = runwayRef.current;
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    const counter = counterRef.current;
    if (!root || !runway || !scroller || !track || !bar || !counter) return;

    return runMedia(root, (c) => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-g-panel]", root);
      let current = 0;

      const setCounter = (index: number) => {
        if (index === current) return;
        current = index;
        counter.textContent = formatIndex(index + 1);
        gsap.fromTo(counter, { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: "power3.out" });
      };

      if (c.desktop || c.mobile) {
        // Vertical scrolling moves the strip sideways on every screen size.
        // On touch screens native swiping is switched off while this runs, so the two never fight.
        if (c.mobile) {
          scroller.style.overflowX = "hidden";
          scroller.scrollLeft = 0;
        }
        const lastPanel = panels[panels.length - 1];

        // Exact travel: stop when the last card sits on the right-hand gutter (no empty space after it).
        // Measured from the real layout every refresh; clientWidth ignores pinch-zoom and scrollbars.
        const distance = () => {
          if (!lastPanel) return 0;
          const gutter = parseFloat(getComputedStyle(track).paddingLeft) || 0;
          return Math.max(0, lastPanel.offsetLeft + lastPanel.offsetWidth + gutter - document.documentElement.clientWidth);
        };

        // Card centres and the viewport width, measured on refresh/resize only (reading layout on
        // every scroll frame forced a reflow each time).
        let centres: number[] = [];
        let viewW = 0;
        const measure = () => {
          viewW = document.documentElement.clientWidth;
          centres = panels.map((panel) => panel.offsetLeft + panel.offsetWidth / 2);
        };
        measure();
        // After a re-measure (e.g. coming back to the page mid-gallery) the counter must match the strip.
        const remeasure = () => {
          measure();
          updateCounter();
        };
        ScrollTrigger.addEventListener("refresh", remeasure);

        const updateCounter = () => {
          const x = Number(gsap.getProperty(track, "x")) || 0;
          const center = -x + viewW / 2;
          let best = 0;
          let bestDistance = Infinity;
          centres.forEach((c, i) => {
            const d = Math.abs(c - center);
            if (d < bestDistance) {
              bestDistance = d;
              best = i;
            }
          });
          setCounter(best);
        };

        // Slide (1) then a short hold on the last card (HOLD) before the section scrolls away.
        const HOLD = 0.12;

        // The section is held by CSS sticky inside a taller runway instead of a scripted pin, so the
        // browser itself keeps it still: no one-frame jump when it locks or lets go on touch screens.
        // Phones and upright tablets hold it centred, larger screens at the top.
        let travel = 0;
        let stickTop = 0;
        const layRunway = () => {
          travel = Math.round(distance() * (c.mobile ? 1 : 0.85) * (1 + HOLD));
          stickTop = c.mobile ? Math.round((window.innerHeight - root.offsetHeight) / 2) : 0;
          root.style.position = "sticky";
          root.style.top = `${stickTop}px`;
          runway.style.height = `${root.offsetHeight + travel}px`;
        };
        layRunway();
        ScrollTrigger.addEventListener("refreshInit", layRunway);

        // Phone browsers grow/shrink the viewport when their address bar hides or shows. ScrollTrigger
        // ignores those height-only resizes (to avoid refresh storms), but this pin starts at
        // "center center", so a stale height made the strip start moving before the section was
        // in place and it could arrive already showing card 2. Re-measure once the height settles,
        // never while the strip itself is pinned (that would jump it mid-swipe).
        let heightStale = false;
        let lastHeight = window.innerHeight;
        let heightTimer = 0;
        const scheduleRefresh = () => {
          window.clearTimeout(heightTimer);
          heightTimer = window.setTimeout(() => {
            if (timeline.scrollTrigger?.isActive) return;
            heightStale = false;
            lastHeight = window.innerHeight;
            ScrollTrigger.refresh();
          }, 250);
        };
        const onResize = () => {
          if (Math.abs(window.innerHeight - lastHeight) < 2) return;
          heightStale = true;
          if (!timeline.scrollTrigger?.isActive) scheduleRefresh();
        };
        window.addEventListener("resize", onResize);

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: updateCounter,
          scrollTrigger: {
            trigger: runway,
            start: () => `top ${stickTop}px`,
            end: () => "+=" + travel,
            // Scrolling is already smooth (Lenis or touch momentum); extra smoothing only makes the strip
            // lag behind and keep moving after the section has been released.
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(bar, { scaleX: Math.min(1, self.progress * (1 + HOLD)) }),
            onToggle: (self) => {
              if (!self.isActive && heightStale) scheduleRefresh();
            },
          },
        });
        // fromTo: the start is always card 01. A plain .to() re-read the strip's current x on every refresh, so
        // a refresh mid-gallery (e.g. returning from a project) made that the new "start" and the strip sat
        // on card 02 while the counter said 01.
        timeline.fromTo(track, { x: 0 }, { x: () => -distance(), duration: 1 }).to({}, { duration: HOLD });

        panels.forEach((panel) => {
          const img = panel.querySelector("[data-parallax]");
          if (!img) return;
          // Kept small: a bigger zoom upscaled the screenshot (soft text) and cropped its left/right edges.
          gsap.set(img, { scale: 1.06 });
          gsap.fromTo(
            img,
            { xPercent: -2.5 },
            {
              xPercent: 2.5,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: timeline,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });

        // Card widths follow the viewport height (svh). Touch browsers change height when their bars
        // show or hide, and ScrollTrigger deliberately ignores height-only resizes there, so the travel
        // distance went stale and the strip slid past the last card. Re-measure whenever the strip's
        // real width changes.
        let lastWidth = track.scrollWidth;
        let timer = 0;
        const observer = new ResizeObserver(() => {
          const width = track.scrollWidth;
          if (Math.abs(width - lastWidth) < 2) return;
          lastWidth = width;
          window.clearTimeout(timer);
          timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
        });
        observer.observe(track);
        panels.forEach((panel) => observer.observe(panel));

        return () => {
          ScrollTrigger.removeEventListener("refresh", remeasure);
          ScrollTrigger.removeEventListener("refreshInit", layRunway);
          root.style.position = "";
          root.style.top = "";
          runway.style.height = "";
          window.removeEventListener("resize", onResize);
          window.clearTimeout(heightTimer);
          observer.disconnect();
          window.clearTimeout(timer);
          scroller.style.overflowX = "";
        };
      }

      // Touch layout: update progress + counter from native horizontal scrolling.
      let max = 0;
      let half = 0;
      let centres: number[] = [];
      const measure = () => {
        max = scroller.scrollWidth - scroller.clientWidth;
        half = scroller.clientWidth / 2;
        centres = panels.map((panel) => panel.offsetLeft + panel.offsetWidth / 2);
      };
      measure();
      const sizeObserver = new ResizeObserver(measure);
      sizeObserver.observe(scroller);
      const onScroll = () => {
        gsap.set(bar, { scaleX: max > 0 ? scroller.scrollLeft / max : 0 });
        const center = scroller.scrollLeft + half;
        let best = 0;
        let bestDistance = Infinity;
        centres.forEach((c, i) => {
          const d = Math.abs(c - center);
          if (d < bestDistance) {
            bestDistance = d;
            best = i;
          }
        });
        setCounter(best);
      };
      scroller.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      return () => {
        sizeObserver.disconnect();
        scroller.removeEventListener("scroll", onScroll);
      };
    });
  }, []);

  return (
    <div ref={runwayRef} className="relative z-10">
      <section
        ref={rootRef}
        id="gallery"
        aria-label="Project gallery"
        className="relative z-10 overflow-hidden bg-ink-2 py-20 lg:flex lg:h-svh lg:flex-col lg:justify-between lg:py-0 lg:pb-8 lg:pt-24"
      >
        {/* Mobile heading (desktop heading lives inside the track) */}
        <div className="px-gutter lg:hidden">
          <p className="eyebrow mb-4 text-mute">Selected work — {formatIndex(projects.length)}</p>
          <SplitText as="h2" text="Project gallery" className="display-l" />
          <p className="mt-4 text-mute">Scroll down to explore every project.</p>
        </div>

        <div
          ref={scrollerRef}
          className="no-scrollbar mt-10 overflow-x-auto overscroll-x-contain scroll-px-gutter snap-x snap-mandatory lg:mt-0 lg:overflow-visible lg:snap-none"
        >
          <div ref={trackRef} className="relative flex w-max items-center gap-5 px-gutter lg:gap-[4vw]">
            {/* Desktop heading panel */}
            <div data-g-heading className="hidden w-[40vw] shrink-0 lg:block">
              <p className="eyebrow mb-6 text-mute">Selected work — {formatIndex(projects.length)}</p>
              <SplitText as="h2" text="Project gallery" className="display-l" />
              <p className="mt-6 max-w-xs text-mute">Keep scrolling — every project, in sequence.</p>
            </div>

            {projects.map((project, index) => (
              <article
                key={project.id}
                data-g-panel
                className="w-[84vw] shrink-0 snap-center lg:w-[min(54vw,calc((100svh-22rem)*1.6))]"
              >
                <TransitionLink href={`/work/${project.slug}`} data-cursor="view" className="block" aria-label={`${project.name} case study`}>
                  <BrowserFrame
                    shot={project.screens.desktopHero}
                    domain={project.domain}
                    sizes="(min-width: 1024px) 58vw, 90vw"
                    eager={near}
                  />
                </TransitionLink>

                <div className="mt-5 flex items-start justify-between gap-6">
                  <div className="min-w-0">
                    <p className="eyebrow text-mute">
                      <span className="tabular-nums">{formatIndex(index + 1)}</span> — {project.industry}
                    </p>
                    <h3 className="mt-2 text-[clamp(1.6rem,2.8vw,3.25rem)] font-medium leading-none tracking-[-0.04em]">
                      {project.name}
                    </h3>
                    <p className="mt-3 line-clamp-2 max-w-lg text-sm leading-relaxed text-mute">{project.summary}</p>
                  </div>
                  <div className="hidden shrink-0 lg:block">
                    <MagneticButton href={`/work/${project.slug}`}>
                      View Project <ArrowUpRight size={16} aria-hidden="true" />
                    </MagneticButton>
                  </div>
                </div>
                <div className="mt-4 lg:hidden">
                  <MagneticButton href={`/work/${project.slug}`}>
                    View Project <ArrowUpRight size={16} aria-hidden="true" />
                  </MagneticButton>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Progress + counter */}
        <div className="mt-8 flex items-center gap-6 px-gutter lg:mt-0">
          <span className="eyebrow tabular-nums text-mute">
            <span className="inline-block overflow-hidden align-bottom">
              <span ref={counterRef} className="inline-block text-paper">
                01
              </span>
            </span>{" "}
            / {formatIndex(projects.length)}
          </span>
          <span className="relative block h-px flex-1 bg-line" aria-hidden="true">
            <span ref={barRef} className="absolute inset-0 origin-left bg-paper" style={{ transform: "scaleX(0)" }} />
          </span>
        </div>
      </section>
    </div>
  );
}
