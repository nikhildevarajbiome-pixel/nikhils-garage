"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import SplitText from "@/components/animations/SplitText";
import Reveal from "@/components/animations/Reveal";
import { runMedia } from "@/lib/animation-utils";

const SERVICES = [
  {
    title: "Website Design & Development",
    description: "Premium responsive websites for businesses and brands.",
  },
  {
    title: "E-commerce Development",
    description: "Online stores, product catalogues, inventory and order management.",
  },
  {
    title: "UI/UX Design",
    description: "Modern, intuitive and visually engaging digital experiences.",
  },
  {
    title: "Custom Admin Dashboards",
    description: "Business management tools and content management solutions.",
  },
  {
    title: "SEO & Performance Optimization",
    description: "Search-friendly architecture and performance-focused development.",
  },
  {
    title: "Website Maintenance & Support",
    description: "Website updates, improvements and ongoing technical support.",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function Services() {
  const rootRef = useRef<HTMLElement>(null);

  // Row numbers roll up from 00, and separators draw in, as each row enters.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    return runMedia(root, (c) => {
      if (c.reduce) return;
      const rows = gsap.utils.toArray<HTMLElement>("[data-service-row]", root);

      rows.forEach((row, i) => {
        const number = row.querySelector<HTMLElement>("[data-service-number]");
        const line = row.querySelector("[data-service-line]");
        const state = { value: 0 };

        if (number) number.textContent = "00";
        gsap.set(line, { scaleX: 0, transformOrigin: "left center" });

        gsap
          .timeline({ scrollTrigger: { trigger: row, start: "top 88%", once: true } })
          .to(line, { scaleX: 1, duration: 1.2, ease: "power4.out" }, 0)
          .to(
            state,
            {
              value: i + 1,
              duration: 0.9,
              ease: "power3.out",
              onUpdate: () => {
                if (number) number.textContent = pad(Math.round(state.value));
              },
            },
            0.1,
          );
      });
    });
  }, []);

  return (
    <section ref={rootRef} id="services" aria-label="Services" className="relative bg-ink px-gutter py-[8vh] lg:py-[10vh]">
      <div className="mb-10 grid gap-6 lg:mb-16 lg:grid-cols-12 lg:gap-x-12">
        <p className="eyebrow text-mute lg:col-span-2">Services</p>
        {/* desktop: columns 3–10 of 12, centred on the page like the About block */}
        <SplitText as="h2" text="What I can build for your business." className="display-l lg:col-span-8 lg:col-start-3" />
      </div>

      <ol className="relative">
        {SERVICES.map((service, i) => (
          <li key={service.title} data-service-row className="group relative">
            <span
              data-service-line
              aria-hidden="true"
              className="absolute inset-x-0 top-0 block h-px origin-left bg-line"
            />
            <div className="grid items-baseline gap-4 py-8 lg:grid-cols-12 lg:gap-6 lg:py-12">
              <span
                data-service-number
                className="eyebrow tabular-nums text-mute lg:col-span-1 lg:text-base"
              >
                {pad(i + 1)}
              </span>
              <h3 className="display-m transition-[transform,color] duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:translate-x-3 group-hover:text-accent lg:col-span-7">
                {service.title}
              </h3>
              <Reveal as="p" className="max-w-sm text-mute lg:col-span-4">
                {service.description}
              </Reveal>
            </div>
          </li>
        ))}
        <li aria-hidden="true" className="h-px bg-line" />
      </ol>
    </section>
  );
}
