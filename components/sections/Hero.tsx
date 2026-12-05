"use client";

import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import gsap from "gsap";
import SplitText from "@/components/animations/SplitText";
import MagneticButton from "@/components/ui/MagneticButton";
import LocalTime from "@/components/ui/LocalTime";
import { runMedia, whenIntroReady } from "@/lib/animation-utils";
import { siteConfig } from "@/lib/site";

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    return runMedia(root, (c) => {
      const intro = root.querySelectorAll("[data-hero-intro]");
      gsap.set(intro, { autoAlpha: 1 });
      if (c.reduce) return;

      // Entrance: supporting elements follow the headline once the loader has lifted.
      gsap.set(intro, { y: 28, opacity: 0 });
      const entrance = gsap.to(intro, {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out",
        stagger: 0.1,
        delay: 0.5,
        paused: true,
      });
      const stopWaiting = whenIntroReady(() => {
        entrance.play();
      });

      // Scroll-linked exit: headline rises and softly scales, supporting text fades.
      if (c.desktop) {
        const headline = root.querySelector("[data-hero-headline]");
        const fades = root.querySelectorAll("[data-hero-fade]");
        gsap
          .timeline({
            scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
          })
          .to(headline, { yPercent: -16, scale: 0.93, transformOrigin: "left top", ease: "none" }, 0)
          .to(fades, { opacity: 0, y: -50, ease: "none" }, 0);
      }

      return stopWaiting;
    });
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Introduction"
      className="relative flex min-h-[92svh] flex-col justify-end overflow-hidden px-gutter pb-12 pt-28 lg:min-h-svh lg:justify-between lg:pb-10 lg:pt-36"
    >
      {/* Moving hairlines — editorial column guides */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {[16.66, 41.66, 66.66, 91.66].map((left, i) => (
          <span
            key={left}
            className="hairline"
            style={{ left: `${left}%`, ["--sweep-delay" as string]: `${i * -2.2}s` }}
          />
        ))}
      </div>

      <div className="relative z-10">
        <h1 data-hero-headline className="display-xl max-w-[16ch]">
          <SplitText
            text={siteConfig.hero.headline}
            mode="load"
            delay={0.05}
            stagger={0.07}
            italicWords={["stand", "out"]}
          />
        </h1>

        <p
          data-hero-intro
          data-hero-fade
          className="reveal-hide mt-8 max-w-sm text-lg leading-snug text-mute lg:ml-[43%] lg:mt-10 lg:max-w-[22rem]"
        >
          {siteConfig.hero.support}
        </p>
      </div>

      <div className="relative z-10 mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <p data-hero-intro data-hero-fade className="reveal-hide flex items-center gap-3 text-sm text-mute">
          <span className="pulse-dot" aria-hidden="true" />
          <span>
            {siteConfig.location} · <LocalTime />
          </span>
        </p>

        <div data-hero-intro data-hero-fade className="reveal-hide">
          <MagneticButton href="/#work" variant="pill">
            Explore My Work
          </MagneticButton>
        </div>

        <a
          data-hero-intro
          data-hero-fade
          href="#work"
          className="reveal-hide hidden items-center gap-4 text-sm text-mute transition-colors hover:text-paper sm:flex"
          aria-label="Scroll to selected work"
        >
          <span className="scroll-cue" aria-hidden="true" />
          <span className="flex items-center gap-2">
            Scroll <ArrowDown size={14} aria-hidden="true" />
          </span>
        </a>
      </div>
    </section>
  );
}
