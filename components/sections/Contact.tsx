import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import SplitText from "@/components/animations/SplitText";
import Magnetic from "@/components/animations/Magnetic";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import MagneticButton from "@/components/ui/MagneticButton";
import { siteConfig } from "@/lib/site";

const { contact } = siteConfig;

const ROWS: { label: string; value: string; href: string; external: boolean; icon?: "github" | "linkedin" }[] = [
  { label: "Email", value: contact.email, href: contact.emailHref, external: false },
  { label: "Phone", value: contact.phone, href: contact.phoneHref, external: false },
  { label: "WhatsApp", value: contact.phone, href: contact.whatsappHref, external: true },
  { label: "Instagram", value: contact.instagramHandle, href: contact.instagram, external: true },
  { label: "GitHub", value: contact.githubHandle, href: contact.github, external: true, icon: "github" },
  { label: "LinkedIn", value: contact.linkedinHandle, href: contact.linkedin, external: true, icon: "linkedin" },
];

export default function Contact() {
  return (
    <section
      id="contact"
      aria-label="Contact"
      className="relative bg-ink px-gutter pb-[10vh] pt-[9vh] lg:pb-[12vh] lg:pt-[11vh]"
    >
      <p className="eyebrow mb-8 text-mute">Contact</p>

      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <SplitText
          as="h2"
          text="Let's build something great together."
          className="display-xl block min-w-0 max-w-[14ch]"
          italicWords={["great"]}
        />

        <div className="shrink-0">
          <MagneticButton href={contact.whatsappHref} variant="circle" strength={0.4} ariaLabel="Get in touch on WhatsApp">
            Get In Touch
          </MagneticButton>
        </div>
      </div>

      <Reveal as="ul" stagger className="mt-14 border-t border-line lg:mt-20">
        {ROWS.map((row) => (
          <li key={row.label} className="border-b border-line">
            <a
              href={row.href}
              className="group flex items-center justify-between gap-4 py-5 sm:gap-6 sm:py-6 lg:py-8"
              {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <span className="eyebrow w-20 shrink-0 text-mute sm:w-28 lg:w-48">{row.label}</span>
              <span className="min-w-0 flex-1 text-[clamp(1.05rem,2.6vw,2.75rem)] font-medium tracking-[-0.03em] [overflow-wrap:anywhere] transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:translate-x-3">
                {row.value}
              </span>
              {row.icon ? (
                <Magnetic strength={0.6} className="shrink-0">
                  {row.icon === "github" ? (
                    <GithubIcon className="size-6 text-mute transition-colors duration-500 group-hover:text-accent" />
                  ) : (
                    <LinkedinIcon className="size-6 text-mute transition-colors duration-500 group-hover:text-accent" />
                  )}
                </Magnetic>
              ) : (
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-6 shrink-0 text-mute transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
                />
              )}
            </a>
          </li>
        ))}
        <li className="flex items-center justify-between gap-6 border-b border-line py-6 lg:py-8">
          <span className="eyebrow w-20 shrink-0 text-mute sm:w-28 lg:w-48">Location</span>
          <span className="min-w-0 flex-1 text-[clamp(1.05rem,2.6vw,2.75rem)] font-medium tracking-[-0.03em]">
            {siteConfig.location}
          </span>
        </li>
      </Reveal>
    </section>
  );
}
