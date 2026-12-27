"use client";

import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Reveal from "@/components/animations/Reveal";
import SplitText from "@/components/animations/SplitText";
import MagneticButton from "@/components/ui/MagneticButton";
import { useNearViewport } from "@/lib/use-near-viewport";
import { cn } from "@/lib/utils";

const TOUR_URL = "https://madansamplevirtualtour.netlify.app";

const VIEWS = [
  { id: "aerial", label: "Aerial", alt: "Aerial photo of the farmland with plot markers" },
  { id: "day", label: "Day", alt: "3D master plan of the farmland in daylight" },
  { id: "evening", label: "Evening", alt: "The same 3D master plan in the evening" },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

/**
 * Farmland virtual tour, between the project gallery and "All work".
 * The buttons crossfade between three views; the picture and the main button open the live tour.
 * Phones get their own portrait screenshots. The lazy image of the other layout is display:none,
 * so each device only downloads its own set, and nothing loads until the section is near.
 */
export default function RealEstate() {
  const rootRef = useRef<HTMLElement>(null);
  const near = useNearViewport(rootRef, "1200px");
  const [active, setActive] = useState<ViewId>("aerial");

  return (
    <section
      ref={rootRef}
      id="real-estate"
      aria-label="Real estate"
      className="relative z-10 bg-[#16240f] px-gutter py-[clamp(3.25rem,8vh,5.5rem)] lg:grid lg:grid-cols-[4fr_7fr] lg:grid-rows-[1fr_auto] lg:gap-x-[clamp(1.75rem,4vw,4rem)]"
    >
      <div className="min-w-0">
        <p className="eyebrow mb-5 text-[#c5ea6a]">Real estate</p>
        <SplitText
          as="h2"
          text="See the land before you visit."
          italicWords={["before"]}
          className="text-[clamp(2.6rem,4.7vw,5.5rem)] font-medium leading-[0.98] tracking-[-0.045em]"
        />
        <Reveal className="mt-6">
          <p className="max-w-md leading-relaxed text-[#d5dfc8]">
            A virtual tour of a farmland project. Fly over the site, open the 3D master plan and switch it from day to
            evening.
          </p>
          <div className="mt-6">
            <MagneticButton
              href={TOUR_URL}
              style={{
                ["--btn-bg" as string]: "#c5ea6a",
                ["--btn-border" as string]: "#c5ea6a",
                ["--btn-fg" as string]: "#13200a",
                ["--btn-fill" as string]: "#f5f5f5",
                ["--btn-fill-fg" as string]: "#13200a",
              }}
            >
              Open Virtual Tour <ArrowUpRight size={16} aria-hidden="true" />
            </MagneticButton>
          </div>
        </Reveal>
      </div>

      <div role="group" aria-label="Choose a view" data-cursor="small" className="mb-4 mt-7 flex gap-2 lg:mb-0 lg:self-end">
        {VIEWS.map((view) => (
          <button
            key={view.id}
            type="button"
            aria-pressed={active === view.id}
            onClick={() => setActive(view.id)}
            className={cn(
              "min-h-11 cursor-pointer rounded-full border px-5 font-medium transition-colors duration-300 max-lg:flex-1 max-lg:px-2",
              active === view.id ? "border-paper bg-paper text-[#16240f]" : "border-white/30 hover:border-white",
            )}
          >
            {view.label}
          </button>
        ))}
      </div>

      <Reveal className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
        <a
          href={TOUR_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="view"
          aria-label="Open the farmland virtual tour"
          className="relative block aspect-[5/7] overflow-hidden rounded-[10px] bg-[#23361a] sm:aspect-[16/10]"
        >
          {near
            ? VIEWS.map((view) => (
                <span
                  key={view.id}
                  aria-hidden={active !== view.id}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none",
                    active === view.id ? "opacity-100" : "opacity-0",
                  )}
                >
                  <Image
                    src={`/tours/farmland/${view.id}-mobile.webp`}
                    alt={view.alt}
                    fill
                    sizes="92vw"
                    quality={90}
                    className="object-cover object-bottom sm:hidden"
                  />
                  <Image
                    src={`/tours/farmland/${view.id}.webp`}
                    alt={view.alt}
                    fill
                    sizes="(min-width: 1024px) 60vw, 92vw"
                    quality={90}
                    className="object-cover max-sm:hidden"
                  />
                </span>
              ))
            : null}
        </a>
      </Reveal>
    </section>
  );
}
