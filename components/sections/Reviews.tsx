import Image from "next/image";
import Reveal from "@/components/animations/Reveal";
import SplitText from "@/components/animations/SplitText";
import TransitionLink from "@/components/ui/TransitionLink";
import { getProjects } from "@/lib/projects";
import { getReviews } from "@/lib/reviews";

/** Client reviews, each beside the website it is about. Renders nothing until there are reviews. */
export default function Reviews() {
  const projects = getProjects();
  const items = getReviews().flatMap((review) => {
    const project = projects.find((p) => p.slug === review.project);
    return project ? [{ review, project }] : [];
  });
  if (items.length === 0) return null;

  return (
    <section id="reviews" aria-label="Client reviews" className="relative bg-ink px-gutter py-[8vh] lg:py-[10vh]">
      <div className="mb-10 grid gap-6 lg:mb-16 lg:grid-cols-12 lg:gap-x-12">
        <p className="eyebrow text-mute lg:col-span-2">Reviews</p>
        <SplitText
          as="h2"
          text="What my clients say."
          italicWords={["clients"]}
          className="display-l lg:col-span-8 lg:col-start-3"
        />
      </div>

      <ul className="border-b border-line">
        {items.map(({ review, project }) => (
          <li key={`${review.project}-${review.quote}`} className="border-t border-line py-8 lg:py-12">
            <Reveal as="figure" className="grid gap-7 lg:grid-cols-12 lg:gap-x-12">
              <blockquote className="max-w-[46ch] text-pretty text-[clamp(1.35rem,2.1vw,2.25rem)] font-medium leading-[1.3] tracking-[-0.02em] lg:order-2 lg:col-span-8">
                <p>“{review.quote}”</p>
              </blockquote>
              <figcaption className="flex items-center gap-5 lg:order-1 lg:col-span-4 lg:flex-col lg:items-start">
                <TransitionLink
                  href={`/work/${project.slug}`}
                  data-cursor="view"
                  aria-label={`See the ${project.name} project`}
                  className="group relative block aspect-[16/10] w-32 shrink-0 overflow-hidden rounded-md bg-ink-2 lg:w-full lg:max-w-[20rem]"
                >
                  <Image
                    src={project.screens.desktopHero.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 320px, 128px"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                </TransitionLink>
                <div className="min-w-0">
                  <p className="text-lg font-medium tracking-[-0.02em]">{review.name}</p>
                  <p className="mt-1 text-mute">{review.role ? `${review.role}, ${project.name}` : project.name}</p>
                </div>
              </figcaption>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
