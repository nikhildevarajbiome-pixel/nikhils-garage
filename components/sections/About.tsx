import Reveal from "@/components/animations/Reveal";
import F1Track from "@/components/sections/F1Track";
import SplitText from "@/components/animations/SplitText";
import { getDirectoryProjects } from "@/lib/projects";
import { siteConfig } from "@/lib/site";

const FACTS = [
  { label: "Based in", value: siteConfig.location },
  { label: "Education", value: "Bachelor of Computer Applications (BCA)" },
  { label: "Practice", value: "Full-stack development" },
  { label: "Focus", value: "Creative web development" },
  { label: "Approach", value: "Business-focused solutions" },
];

export default function About() {
  const count = getDirectoryProjects().length;

  return (
    <section id="about" aria-label="About" className="relative bg-ink px-gutter py-[9vh] lg:py-[11vh]">
      <div className="grid gap-12 lg:grid-cols-12">
        <p className="eyebrow text-mute lg:col-span-2">About</p>

        {/* desktop: columns 3–10 of 12, so the block sits exactly in the middle of the page */}
        <div className="lg:col-span-8 lg:col-start-3">
          <SplitText
            as="h2"
            text="I'm Nikhil Devaraj, an independent full-stack web developer based in Bengaluru, India."
            className="display-m"
            italicWords={["independent", "full-stack"]}
          />

          <Reveal className="mt-10 max-w-2xl text-lg leading-relaxed text-mute lg:mt-14">
            <p>
              I build modern, responsive and performance-focused websites for businesses across different
              industries.
            </p>
            <p className="mt-6">
              My approach combines creative design, smooth digital experiences and practical business
              functionality. From business websites to e-commerce platforms and custom dashboards, I focus
              on building solutions that are both visually engaging and functional.
            </p>
            <p className="mt-6">
              Outside of code, I&apos;m driven by speed and machines. It started with Hot Wheels and RC cars and
              grew into a love for F1, go-karting and motorsport. That same obsession with precision and
              detail goes into every website I build.
            </p>
          </Reveal>

          <Reveal as="dl" stagger className="mt-12 grid border-t border-line sm:grid-cols-2 sm:gap-x-12 lg:mt-16">
            {FACTS.map((fact) => (
              <div key={fact.label} className="flex items-baseline justify-between gap-6 border-b border-line py-5">
                <dt className="eyebrow text-mute">{fact.label}</dt>
                <dd className="text-right text-lg font-medium tracking-[-0.02em]">{fact.value}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-6 border-b border-line py-5">
              <dt className="eyebrow text-mute">Selected work</dt>
              <dd className="text-right text-lg font-medium tracking-[-0.02em]">{count} featured client projects</dd>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Full-bleed track: the car drives across as this part of the page scrolls by */}
      <div className="-mx-gutter mt-16 lg:mt-24">
        <F1Track />
      </div>
    </section>
  );
}
