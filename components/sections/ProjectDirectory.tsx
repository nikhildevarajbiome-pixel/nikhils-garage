"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import Image from "next/image";
import { blurProps } from "@/lib/blur";
import Reveal from "@/components/animations/Reveal";
import SplitText from "@/components/animations/SplitText";
import TransitionLink from "@/components/ui/TransitionLink";
import { useNearViewport } from "@/lib/use-near-viewport";
import { MQ, registerGsap } from "@/lib/animation-utils";
import { formatIndex } from "@/lib/projects";
import type { Project } from "@/lib/projects";

/**
 * Minimal editorial project directory.
 * Desktop (fine pointer): a floating preview follows the cursor, crossfades between projects with
 * no flicker (new image fades in on top of the old one), and the cursor becomes a "View" circle.
 * Touch / mobile: no cursor behaviour — each row carries an inline thumbnail instead.
 */
export default function ProjectDirectory({ projects }: { projects: Project[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  // Hover previews are only downloaded where the hover effect exists, and only near the list.
  const loadPreviews = useNearViewport(rootRef, "1600px", MQ.followPreview);

  useEffect(() => {
    const root = rootRef.current;
    const preview = previewRef.current;
    if (!root || !preview) return;

    registerGsap();
    const mm = gsap.matchMedia();

    mm.add(MQ.followPreview, () => {
      const list = root.querySelector<HTMLElement>("[data-dir-list]");
      if (!list) return;
      const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-dir-row]"));
      const slides = Array.from(preview.querySelectorAll<HTMLElement>("[data-slide]"));

      gsap.set(preview, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
      gsap.set(slides, { opacity: 0 });

      const xTo = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3" });
      const yTo = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3" });
      const rotTo = gsap.quickTo(preview, "rotation", { duration: 0.5, ease: "power3" });

      let lastX = 0;
      let z = 1;
      let activeIndex = -1;
      const settle = gsap.delayedCall(0.08, () => rotTo(0));

      const onMove = (e: PointerEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
        rotTo(gsap.utils.clamp(-9, 9, (e.clientX - lastX) * 0.3));
        lastX = e.clientX;
        settle.restart(true);
      };

      const show = (e: PointerEvent) => {
        gsap.set(preview, { x: e.clientX, y: e.clientY });
        lastX = e.clientX;
        gsap.to(preview, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      };

      const hide = () => {
        gsap.to(preview, {
          scale: 0.6,
          autoAlpha: 0,
          duration: 0.35,
          ease: "power3.in",
          overwrite: "auto",
          onComplete: () => {
            gsap.set(slides, { opacity: 0 });
            activeIndex = -1;
          },
        });
      };

      const activate = (index: number) => {
        if (index === activeIndex) return;
        activeIndex = index;
        const slide = slides[index];
        if (!slide) return;
        z += 1;
        slide.style.zIndex = String(z);
        gsap.fromTo(slide, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out", overwrite: true });
      };

      const handlers = rows.map((row, i) => {
        const fn = () => activate(i);
        row.addEventListener("pointerenter", fn);
        return { row, fn };
      });

      list.addEventListener("pointerenter", show);
      list.addEventListener("pointermove", onMove, { passive: true });
      list.addEventListener("pointerleave", hide);

      return () => {
        handlers.forEach(({ row, fn }) => row.removeEventListener("pointerenter", fn));
        list.removeEventListener("pointerenter", show);
        list.removeEventListener("pointermove", onMove);
        list.removeEventListener("pointerleave", hide);
        settle.kill();
        gsap.set(preview, { clearProps: "all" });
        gsap.set(slides, { clearProps: "all" });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} aria-label="Project directory" className="relative z-10 bg-ink px-gutter py-[8vh] lg:py-[10vh]">
      <div className="mb-10 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow mb-5 text-mute">Directory — {formatIndex(projects.length)} projects</p>
          <SplitText as="h2" text="All work" className="display-l" />
        </div>
        <Reveal as="p" className="max-w-xs text-mute">
          Every website, in one list. Select a project to open its case study.
        </Reveal>
      </div>

      <ul data-dir-list className="dir-list border-b border-line">
        {projects.map((project, index) => (
          <li key={project.id} className="border-t border-line">
            <TransitionLink
              href={`/work/${project.slug}`}
              data-dir-row
              data-cursor="view"
              className="group flex items-center justify-between gap-4 py-6 lg:gap-8 lg:py-10"
            >
              <span className="flex min-w-0 flex-1 items-baseline gap-4 lg:gap-10">
                <span className="eyebrow w-6 shrink-0 tabular-nums text-mute">{formatIndex(index + 1)}</span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="display-m block transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:translate-x-4">
                    {project.name}
                  </span>
                  <span className="text-sm text-mute lg:hidden">
                    {project.industry} · {project.type}
                  </span>
                </span>
              </span>

              <span className="hidden w-[20%] text-mute lg:block">{project.industry}</span>
              <span className="hidden w-[22%] text-mute lg:block">{project.type}</span>

              {/* Touch preview */}
              <span className="relative block h-12 w-20 shrink-0 overflow-hidden bg-ink-2 lg:hidden">
                <Image
                  src={project.screens.desktopHero.src}
                  alt={`${project.name} website preview`}
                  fill
                  sizes="80px"
                  {...blurProps(project.screens.desktopHero.src)}
                  className="object-cover object-top"
                />
              </span>

              <ArrowUpRight
                aria-hidden="true"
                className="size-6 shrink-0 transition-all duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent lg:size-9"
              />
            </TransitionLink>
          </li>
        ))}
      </ul>

      {/* Cursor-following preview (desktop, fine pointer) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 aspect-[16/10] w-[clamp(18rem,26vw,28rem)] overflow-hidden bg-ink-2 opacity-0 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] max-lg:hidden"
        style={{ visibility: "hidden" }}
      >
        {projects.map((project) => (
          <div key={project.id} data-slide className="absolute inset-0">
            {loadPreviews ? (
              <Image
                src={project.screens.desktopHero.src}
                alt=""
                fill
                sizes="28vw"
                quality={90}
                loading="eager"
                fetchPriority="low"
                className="object-cover object-top"
              />
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
