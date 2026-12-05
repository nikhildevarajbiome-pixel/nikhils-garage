"use client";

import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import gsap from "gsap";
import MagneticButton from "@/components/ui/MagneticButton";
import { SocialIconLink } from "@/components/ui/SocialIcons";
import CurrentYear from "@/components/ui/CurrentYear";
import LocalTime from "@/components/ui/LocalTime";
import { runMedia, scrollToTarget } from "@/lib/animation-utils";
import { siteConfig } from "@/lib/site";

export default function Footer() {
  const rootRef = useRef<HTMLElement>(null);

  // Footer content rises out from under the contact section.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return runMedia(root, (c) => {
      if (!c.desktop) return;
      const inner = root.querySelector("[data-footer-inner]");
      gsap.fromTo(
        inner,
        { yPercent: -22 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom bottom", scrub: true },
        },
      );
    });
  }, []);

  return (
    <footer ref={rootRef} className="relative z-10 bg-ink-2 text-paper">
      {/* Curved lead-in from the contact section */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-full h-[min(8vw,7rem)] bg-ink-2"
        style={{ borderTopLeftRadius: "50% 100%", borderTopRightRadius: "50% 100%" }}
      />

      <div data-footer-inner className="px-gutter pb-8 pt-28 lg:pt-24">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-3">
            <p className="text-2xl font-medium tracking-[-0.03em]">{siteConfig.brand}</p>
            <p className="max-w-xs text-mute">{siteConfig.role}</p>
            <p className="flex items-center gap-3 text-sm text-mute">
              <span className="pulse-dot" aria-hidden="true" />
              {siteConfig.location} · <LocalTime />
            </p>
          </div>

          <ul className="flex flex-wrap gap-3" aria-label="Social and contact links">
            <li>
              <SocialIconLink network="instagram" href={siteConfig.contact.instagram} label="Instagram profile (opens in a new tab)" className="size-12" />
            </li>
            <li>
              <SocialIconLink network="whatsapp" href={siteConfig.contact.whatsappHref} label="WhatsApp chat (opens in a new tab)" className="size-12" />
            </li>
            <li>
              <SocialIconLink network="email" href={siteConfig.contact.emailHref} label="Send an email" className="size-12" />
            </li>
            <li>
              <SocialIconLink network="github" href={siteConfig.contact.github} label="GitHub profile (opens in a new tab)" className="size-12" />
            </li>
            <li>
              <SocialIconLink network="linkedin" href={siteConfig.contact.linkedin} label="LinkedIn profile (opens in a new tab)" className="size-12" />
            </li>
          </ul>

          <MagneticButton onClick={() => scrollToTarget(0, { duration: 1.6 })} ariaLabel="Back to top">
            Back to Top <ArrowUp size={16} aria-hidden="true" />
          </MagneticButton>
        </div>

        <div className="mt-20 overflow-hidden lg:mt-28">
          <p
            aria-hidden="true"
            className="whitespace-nowrap text-[clamp(3rem,12.8vw,16rem)] font-medium pb-[0.2em] leading-[0.85] tracking-[-0.06em] text-paper/90"
          >
            Nikhil Devaraj
          </p>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-2 border-t border-line pt-6 text-sm text-mute sm:flex-row">
          <p>
            © <CurrentYear /> {siteConfig.brand}. All rights reserved.
          </p>
          <p>Full-Stack Developer &amp; Digital Creator</p>
        </div>
      </div>
    </footer>
  );
}
