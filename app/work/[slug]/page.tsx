import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import ScrollReveal from "@/components/animations/ScrollReveal";
import SplitText from "@/components/animations/SplitText";
import { BrowserFrame, PhoneFrame } from "@/components/projects/DeviceFrames";
import FullPagePreview from "@/components/projects/FullPagePreview";
import ProjectVideo from "@/components/projects/ProjectVideo";
import MagneticButton from "@/components/ui/MagneticButton";
import TransitionLink from "@/components/ui/TransitionLink";
import { formatIndex, getNextProject, getProject, getProjects } from "@/lib/projects";
import { getProjectReviews } from "@/lib/reviews";
import { siteConfig } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const title = `${project.name} — ${project.type}`;
  // Same version tag as the screenshots, so a re-capture refreshes cached link previews too.
  const version = project.screens.desktopHero.src.split("?")[1];
  const image = {
    url: `/og/${project.slug}.jpg${version ? `?${version}` : ""}`,
    width: 1200,
    height: 630,
    alt: `${project.name} website by ${siteConfig.name}`,
  };
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { title, description: project.summary, url: `/work/${project.slug}`, type: "article", images: [image] },
    twitter: { card: "summary_large_image", title, description: project.summary, images: [image] },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const next = getNextProject(project.slug);
  const index = getProjects().findIndex((p) => p.slug === project.slug);
  const serif = project.typeface === "serif";
  const headingFont = serif ? "font-serif font-normal tracking-[-0.03em]" : "font-medium tracking-[-0.045em]";

  const theme = {
    backgroundColor: project.colors.background,
    color: project.colors.foreground,
  } as CSSProperties;
  const buttonStyle = {
    ["--btn-border" as string]: `${project.colors.foreground}55`,
    ["--btn-fg" as string]: project.colors.foreground,
    ["--btn-fill" as string]: project.colors.accent,
    ["--btn-fill-fg" as string]: "#0d0d0d",
  } as CSSProperties;
  const accent = { color: project.colors.accent } as CSSProperties;
  const [heroShot, ...moreShots] = project.screens.features;

  const pageUrl = `${siteConfig.url}/work/${project.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${pageUrl}#work`,
        name: project.name,
        headline: `${project.name} — ${project.type}`,
        description: project.overview,
        url: pageUrl,
        image: `${siteConfig.url}/og/${project.slug}.jpg`,
        genre: project.type,
        about: project.industry,
        creator: { "@id": `${siteConfig.url}/#person` },
        ...(project.url ? { sameAs: project.url } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Work", item: `${siteConfig.url}/#work` },
          { "@type": "ListItem", position: 3, name: project.name, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <article style={theme}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      {/* 1 — Cinematic introduction */}
      <header className="relative flex flex-col overflow-hidden px-gutter pb-12 pt-32 lg:min-h-svh lg:justify-end lg:pb-16 lg:pt-40">
        <ProjectVideo video={project.video} tint={project.colors.background} tintOpacity={0.7} />
        <div className="relative z-10 mb-10 flex items-center justify-between gap-6">
          <TransitionLink href="/#work" className="line-link eyebrow opacity-70">
            ← All work
          </TransitionLink>
          <span className="eyebrow tabular-nums opacity-70" style={accent}>
            {formatIndex(index + 1)} / {formatIndex(getProjects().length)}
          </span>
        </div>

        <h1 className={`display-xl relative z-10 ${headingFont}`}>
          <SplitText text={project.name} mode="load" stagger={0.08} />
        </h1>

        <dl className="relative z-10 mt-12 grid gap-6 border-t border-current/20 pt-6 sm:grid-cols-3">
          <div>
            <dt className="eyebrow opacity-75">Industry</dt>
            <dd className="mt-2 text-lg font-medium">{project.industry}</dd>
          </div>
          <div>
            <dt className="eyebrow opacity-75">Project type</dt>
            <dd className="mt-2 text-lg font-medium">{project.type}</dd>
          </div>
          <div>
            <dt className="eyebrow opacity-75">Live website</dt>
            <dd className="mt-2 text-lg font-medium">
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="line-link">
                {project.domain}
              </a>
            </dd>
          </div>
        </dl>
      </header>

      {/* 2 — Overview */}
      <section aria-label="Overview" className="px-gutter py-[7vh] lg:py-[9vh]">
        <div className="grid gap-10 lg:grid-cols-12">
          <p className="eyebrow opacity-75 lg:col-span-3">Overview</p>
          <Reveal as="p" className="lead lg:col-span-8 lg:col-start-4">
            {project.overview}
          </Reveal>
        </div>
      </section>

      {/* 3 — Large desktop screenshot */}
      <section aria-label="Desktop home page" className="px-gutter">
        <ScrollReveal parallax={5} className="mx-auto max-w-[1500px]">
          <BrowserFrame shot={project.screens.desktopHero} domain={project.domain} sizes="(min-width: 1536px) 1500px, 92vw" />
        </ScrollReveal>
      </section>

      {/* 4 — Design approach */}
      <section aria-label="Design approach" className="px-gutter py-[7vh] lg:py-[10vh]">
        <div className="grid gap-10 lg:grid-cols-12">
          <p className="eyebrow opacity-75 lg:col-span-3">Design approach</p>
          <div className="lg:col-span-8 lg:col-start-4">
            <Reveal as="p" className="lead">
              {project.designApproach}
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5 — Key features */}
      <section aria-label="Key features" className="px-gutter pb-[7vh] lg:pb-[10vh]">
        <div className="grid gap-10 lg:grid-cols-12">
          <p className="eyebrow opacity-75 lg:col-span-3">Key features</p>
          <Reveal as="ol" stagger className="border-t border-current/20 lg:col-span-9">
            {project.features.map((feature, i) => (
              <li key={feature} className="flex items-baseline gap-6 border-b border-current/20 py-5 lg:gap-10 lg:py-7">
                <span className="eyebrow w-6 shrink-0 tabular-nums opacity-60">{formatIndex(i + 1)}</span>
                <span className={`text-[clamp(1.4rem,3vw,3.25rem)] leading-[1.05] ${headingFont}`}>{feature}</span>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 6 — Technology (only when verified) */}
      {project.technologies.length > 0 ? (
        <section aria-label="Technology stack" className="px-gutter pb-[7vh] lg:pb-[10vh]">
          <div className="grid gap-10 lg:grid-cols-12">
            <p className="eyebrow opacity-75 lg:col-span-3">Technology</p>
            <ul className="flex flex-wrap gap-3 lg:col-span-9">
              {project.technologies.map((tech) => (
                <li key={tech} className="rounded-full border border-current/25 px-5 py-2 text-sm">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 7 — Further desktop screenshots */}
      {heroShot ? (
        <section aria-label="Desktop screenshots" className="px-gutter pb-[6vh] lg:pb-[8vh]">
          <ScrollReveal parallax={5} className="mx-auto max-w-[1500px]">
            <BrowserFrame shot={heroShot} domain={project.domain} sizes="(min-width: 1536px) 1500px, 92vw" />
          </ScrollReveal>
          {moreShots.length > 0 ? (
            <div className="mx-auto mt-8 grid max-w-[1500px] gap-8 lg:mt-12 lg:grid-cols-2 lg:gap-12">
              {moreShots.map((shot, i) => (
                <ScrollReveal key={shot.src} parallax={4} className={i % 2 === 1 ? "lg:mt-24" : ""}>
                  <BrowserFrame shot={shot} domain={project.domain} sizes="(min-width: 1536px) 740px, (min-width: 1024px) 46vw, 92vw" />
                </ScrollReveal>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* 8 — Mobile screenshots */}
      <section aria-label="Mobile screenshots" className="px-gutter py-[6vh] lg:py-[8vh]">
        <div className="mb-12 grid gap-6 lg:mb-20 lg:grid-cols-12">
          <p className="eyebrow opacity-75 lg:col-span-3">Mobile</p>
          <Reveal as="p" className="lead lg:col-span-8 lg:col-start-4">
            Designed to feel intentional on a phone, not shrunk down from the desktop.
          </Reveal>
        </div>
        <div className="mx-auto flex max-w-5xl items-start justify-center gap-6 lg:gap-16">
          <ScrollReveal parallax={0} className="w-[44%] max-w-[17rem]">
            <PhoneFrame shot={project.screens.mobileHero} sizes="(min-width: 1024px) 272px, 44vw" />
          </ScrollReveal>
          <ScrollReveal parallax={0} className="mt-16 w-[44%] max-w-[17rem] lg:mt-32">
            <FullPagePreview shot={project.screens.mobileFull} domain={project.domain} device="mobile" />
          </ScrollReveal>
        </div>
      </section>

      {/* 9 — Full-page preview */}
      <section aria-label="Full page preview" className="px-gutter pb-[7vh] lg:pb-[10vh]">
        <div className="mb-10 flex items-baseline justify-between gap-6">
          <p className="eyebrow opacity-75">Full-page preview</p>
          <p className="eyebrow hidden opacity-60 sm:block">Scroll to travel the page</p>
        </div>
        <div className="mx-auto max-w-[1500px]">
          <ScrollReveal parallax={0}>
            <FullPagePreview shot={project.screens.desktopFull} domain={project.domain} device="desktop" />
          </ScrollReveal>
        </div>
      </section>

      {/* 10 — Client review (only when there is one) */}
      {getProjectReviews(project.slug).map((review) => (
        <section key={review.quote} aria-label="Client review" className="px-gutter pb-[8vh] lg:pb-[11vh]">
          <figure className="grid gap-8 lg:grid-cols-12">
            <p className="eyebrow opacity-75 lg:col-span-3">Client review</p>
            <Reveal className="lg:col-span-8 lg:col-start-4">
              <blockquote className="lead text-pretty">
                <p>“{review.quote}”</p>
              </blockquote>
              <figcaption className="mt-8 text-lg">
                <span className="font-medium">{review.name}</span>
                <span className="opacity-75">
                  , {review.role ? `${review.role}, ` : null}
                  {project.name}
                </span>
              </figcaption>
            </Reveal>
          </figure>
        </section>
      ))}

      {/* 11 — Visit */}
      <section aria-label="Visit website" className="px-gutter pb-[8vh] lg:pb-[11vh]">
        <div className="flex flex-col items-start justify-between gap-10 border-t border-current/20 pt-12 lg:flex-row lg:items-center">
          <SplitText as="h2" text="See it live." className={`display-l ${headingFont}`} />
          <MagneticButton href={project.url} variant="circle" strength={0.4} style={buttonStyle}>
            Visit Live Website <ArrowUpRight size={16} aria-hidden="true" />
          </MagneticButton>
        </div>
      </section>

      {/* Next project */}
      <TransitionLink
        href={`/work/${next.slug}`}
        data-cursor="view"
        aria-label={`Next project: ${next.name}`}
        className="group block px-gutter py-[8vh] transition-colors lg:py-[10vh]"
        style={{ backgroundColor: next.colors.background, color: next.colors.foreground }}
      >
        <p className="eyebrow mb-6 opacity-60">Next project — {formatIndex(getProjects().findIndex((p) => p.slug === next.slug) + 1)}</p>
        <div className="flex items-end justify-between gap-6">
          <span
            className={`display-xl block min-w-0 transition-transform duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:translate-x-4 ${
              next.typeface === "serif" ? "font-serif font-normal tracking-[-0.03em]" : ""
            }`}
          >
            {next.name}
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-10 shrink-0 transition-transform duration-700 group-hover:-translate-y-2 group-hover:translate-x-2 lg:size-20"
            style={{ color: next.colors.accent }}
          />
        </div>
      </TransitionLink>
    </article>
  );
}
