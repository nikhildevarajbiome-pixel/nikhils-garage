const ROW_ONE = ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "HTML5", "CSS3"];
const ROW_TWO = ["GSAP", "Supabase", "PostgreSQL", "Git", "GitHub", "Vercel"];

function Row({ items, reverse, duration }: { items: string[]; reverse?: boolean; duration: number }) {
  const set = (suffix: string, extra?: string) => (
    <div className={`flex shrink-0 items-center ${extra ?? ""}`} aria-hidden="true" key={suffix}>
      {items.map((item, i) => (
        <span key={`${suffix}-${item}`} className="flex items-center">
          <span
            className={`px-6 text-[clamp(2.5rem,7vw,7.5rem)] font-medium leading-[1.1] tracking-[-0.045em] transition-colors duration-300 hover:text-paper lg:px-10 ${
              i % 2 === 0 ? "text-paper" : "text-transparent [-webkit-text-stroke:1px_rgb(245_245_245/0.5)] hover:text-paper"
            }`}
          >
            {item}
          </span>
          <span className="size-2 rounded-full bg-accent" />
        </span>
      ))}
    </div>
  );

  return (
    <div className={`marquee ${reverse ? "marquee--reverse" : ""}`} style={{ ["--marquee-duration" as string]: `${duration}s` }}>
      <div className="marquee-track">
        {set("a")}
        {set("b", "marquee-dup")}
      </div>
    </div>
  );
}

export default function TechStack() {
  return (
    <section aria-label="Technology" className="relative overflow-hidden bg-ink py-[12vh] lg:py-[18vh]">
      <div className="mb-12 grid gap-6 px-gutter lg:mb-20 lg:grid-cols-12">
        <p className="eyebrow text-mute lg:col-span-3">Technology</p>
        <h2 className="max-w-xl text-lg leading-relaxed text-mute lg:col-span-9">
          The tools I use to design, build and ship.
        </h2>
      </div>

      {/* Screen-reader friendly list; the marquee itself is decorative */}
      <ul className="sr-only-text">
        {[...ROW_ONE, ...ROW_TWO].map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="flex flex-col gap-2 lg:gap-4">
        <Row items={ROW_ONE} duration={55} />
        <Row items={ROW_TWO} duration={48} reverse />
      </div>
    </section>
  );
}
