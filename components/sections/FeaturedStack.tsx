"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import SplitText from "@/components/animations/SplitText";
import MagneticButton from "@/components/ui/MagneticButton";
import { BrowserFrame, PhoneFrame } from "@/components/projects/DeviceFrames";
import ProjectVideo from "@/components/projects/ProjectVideo";
import { runMedia } from "@/lib/animation-utils";
import { formatIndex } from "@/lib/projects";
import type { Project } from "@/lib/projects";

/**
 * Sticky stacking showcase.
 * Desktop: every panel is pinned (without pin spacing) for exactly one viewport of scroll while the
 * next panel slides over it. The covered panel scales down and darkens, screenshots reveal through
 * two-layer masks, and the desktop / phone frames drift at different parallax speeds.
 * Total scroll distance is one viewport per project — nothing is padded.
 * Mobile: panels stack naturally with light reveals and native touch scrolling.
 */
export default function FeaturedStack({ projects }: { projects: Project[] }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    return runMedia(root, (c) => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", root);

      if (c.mobile) {
        // Phones / tablets: scroll-linked slide-in (no pinning, so touch scrolling stays native).
        panels.forEach((panel) => {
          const desk = panel.querySelector("[data-desktop-frame]");
          const phone = panel.querySelector("[data-phone-frame]");
          const maskA = panel.querySelectorAll("[data-mask-a]");
          const maskB = panel.querySelectorAll("[data-mask-b]");
          const imgs = panel.querySelectorAll("[data-parallax]");
          const number = panel.querySelector("[data-number]");
          const fades = panel.querySelectorAll("[data-fade]");

          // Text and number slide up as the panel arrives.
          gsap
            .timeline({ scrollTrigger: { trigger: panel, start: "top 90%", end: "top 30%", scrub: 0.5 } })
            .fromTo(number, { xPercent: -30, opacity: 0 }, { xPercent: 0, opacity: 1, ease: "none" }, 0)
            .fromTo(fades, { y: 40, opacity: 0 }, { y: 0, opacity: 1, ease: "none", stagger: 0.08 }, 0.05);

          // Screens slide in from the side and the screenshot is unmasked while scrolling.
          const shots = panel.querySelector("[data-desktop-frame]")?.parentElement ?? panel;
          gsap
            .timeline({ scrollTrigger: { trigger: shots, start: "top 95%", end: "top 40%", scrub: 0.5 } })
            .fromTo(maskA, { yPercent: 100 }, { yPercent: 0, ease: "none" }, 0)
            .fromTo(maskB, { yPercent: -100 }, { yPercent: 0, ease: "none" }, 0)
            .fromTo(imgs, { scale: 1.3 }, { scale: 1.08, ease: "none" }, 0)
            .fromTo(
              desk,
              { xPercent: 18, y: 40, rotate: 3, opacity: 0.4 },
              { xPercent: 0, y: 0, rotate: 0, opacity: 1, ease: "none" },
              0,
            )
            .fromTo(phone, { xPercent: -60, y: 80, rotate: -6 }, { xPercent: 0, y: 0, rotate: 0, ease: "none" }, 0);

          // Gentle parallax while the panel scrolls past.
          gsap.to(phone, {
            yPercent: -14,
            ease: "none",
            scrollTrigger: { trigger: panel, start: "center center", end: "bottom top", scrub: true },
          });
        });
        return;
      }

      if (!c.desktop) return;

      // Mouse scrolling is already smoothed by Lenis: smoothing twice made the frames trail behind.
      const scrub = window.matchMedia("(pointer: coarse)").matches ? 0.3 : true;

      panels.forEach((panel) => {
        // The slot itself never sticks, so its position is always safe to measure.
        const slot = panel.parentElement ?? panel;
        const inner = panel.querySelector("[data-panel-inner]");
        const overlay = panel.querySelector("[data-overlay]");
        const desk = panel.querySelector("[data-desktop-frame]");
        const phone = panel.querySelector("[data-phone-frame]");
        const maskA = panel.querySelectorAll("[data-mask-a]");
        const maskB = panel.querySelectorAll("[data-mask-b]");
        const imgs = panel.querySelectorAll("[data-parallax]");
        const number = panel.querySelector("[data-number]");
        const fades = panel.querySelectorAll("[data-fade]");
        const panelHeight = () => "+=" + panel.offsetHeight;

        gsap.set(imgs, { scale: 1.12 });

        // 1) Entrance — driven by the panel sliding up the viewport.
        gsap
          .timeline({
            scrollTrigger: { trigger: slot, start: "top 85%", end: "top 12%", scrub },
          })
          .fromTo(maskA, { yPercent: 100 }, { yPercent: 0, ease: "none" }, 0)
          .fromTo(maskB, { yPercent: -100 }, { yPercent: 0, ease: "none" }, 0)
          .fromTo(imgs, { scale: 1.3 }, { scale: 1.12, ease: "none" }, 0)
          .fromTo(
            desk,
            { y: 90, rotateX: 7, transformPerspective: 1400, transformOrigin: "50% 100%" },
            { y: 0, rotateX: 0, ease: "none" },
            0,
          )
          .fromTo(phone, { y: 220 }, { y: 0, ease: "none" }, 0)
          .fromTo(number, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, ease: "none" }, 0)
          .fromTo(fades, { y: 36, opacity: 0 }, { y: 0, opacity: 1, ease: "none", stagger: 0.08 }, 0.1);

        // 2) Covered phase: the panel stays put (CSS sticky) while the next one slides over it.
        gsap
          .timeline({
            scrollTrigger: { trigger: slot, start: "top top", end: panelHeight, scrub: true },
          })
          .to(inner, { scale: 0.92, ease: "none" }, 0)
          .to(overlay, { opacity: 0.6, ease: "none" }, 0)
          .to(desk, { yPercent: -5, ease: "none" }, 0)
          .to(phone, { yPercent: -18, ease: "none" }, 0);
      });
    });
  }, []);

  return (
    <div ref={rootRef} aria-label="Featured projects" role="region">
      {/* Heading for screen readers and search engines, so the project titles (h3) sit under an h2. */}
      <h2 className="sr-only">Featured projects</h2>
      {projects.map((project, index) => {
        const style = {
          backgroundColor: project.colors.background,
          color: project.colors.foreground,
        } as CSSProperties;
        const buttonStyle = {
          ["--btn-border" as string]: `${project.colors.foreground}55`,
          ["--btn-fg" as string]: project.colors.foreground,
          ["--btn-fill" as string]: project.colors.accent,
          ["--btn-fill-fg" as string]: "#0d0d0d",
        } as CSSProperties;

        return (
          <div key={project.id} className="panel-slot">
            <article
              data-panel
              className="relative overflow-hidden motion-safe:lg:sticky motion-safe:lg:top-0 lg:h-svh lg:min-h-[640px]"
              style={style}
            >
              <ProjectVideo video={project.video} tint={project.colors.background} tintOpacity={0.74} />
              <div
                data-panel-inner
                className="relative flex h-full flex-col px-gutter pb-14 pt-28 lg:pb-12 lg:pt-28"
              >
                <div className="grid flex-1 grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-6">
                  {/* Copy */}
                  <div className="relative z-10 flex flex-col gap-5 lg:col-span-5">
                    <span
                      data-number
                      className="block text-[clamp(5rem,17vh,11rem)] font-medium leading-[0.85] tracking-[-0.06em] tabular-nums"
                      style={{ color: project.colors.accent }}
                    >
                      {formatIndex(index + 1)}
                    </span>
                    <p data-fade className="eyebrow opacity-70">
                      {project.industry}
                    </p>
                    <SplitText
                      as="h3"
                      text={project.name}
                      className="text-[clamp(2.6rem,5.4vw,7rem)] font-medium leading-[0.95] tracking-[-0.045em]"
                    />
                    <p data-fade className="max-w-md text-base leading-relaxed opacity-75">
                      {project.summary}
                    </p>
                    <div data-fade className="mt-2 flex flex-wrap gap-3">
                      <MagneticButton href={project.url} style={buttonStyle}>
                        {project.linkLabel} <ArrowUpRight size={16} aria-hidden="true" />
                      </MagneticButton>
                      {project.featuredOnly ? null : (
                        <MagneticButton href={`/work/${project.slug}`} style={buttonStyle}>
                          View Case Study
                        </MagneticButton>
                      )}
                    </div>
                  </div>

                  {/* Devices */}
                  <div className="relative lg:col-span-7">
                    <div data-desktop-frame className="relative w-full lg:w-[min(100%,calc((100svh-12rem)*1.6))] lg:ml-auto">
                      <BrowserFrame
                        shot={project.screens.desktopHero}
                        domain={project.domain}
                        sizes="(min-width: 1024px) 56vw, 92vw"
                      />
                    </div>
                    <div
                      data-phone-frame
                      className="absolute -bottom-8 left-[4%] w-[26%] max-w-[11rem] lg:-bottom-6 lg:left-[2%] lg:w-[clamp(7rem,12vw,12.5rem)] lg:max-w-none"
                    >
                      <PhoneFrame shot={project.screens.mobileHero} sizes="(min-width: 1024px) 13vw, 28vw" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Darkens as the next project covers this one */}
              <div data-overlay aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black opacity-0" />
            </article>
          </div>
        );
      })}
    </div>
  );
}
