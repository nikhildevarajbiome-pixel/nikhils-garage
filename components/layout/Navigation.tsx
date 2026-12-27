"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { Mail, Phone } from "lucide-react";
import Magnetic from "@/components/animations/Magnetic";
import MagneticButton from "@/components/ui/MagneticButton";
import { SocialIconLink } from "@/components/ui/SocialIcons";
import TransitionLink from "@/components/ui/TransitionLink";
import { getLenis, prefersReducedMotion } from "@/lib/animation-utils";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const SECTION_IDS = siteConfig.nav.map((item) => item.id);
const MENU_ITEMS = [{ label: "Home", href: "/", id: "" }, ...siteConfig.nav];

export default function Navigation() {
  const pathname = usePathname();
  // The menu is tied to the path it was opened on, so any route change closes it without an effect.
  const [menu, setMenu] = useState({ open: false, path: pathname });
  const open = menu.open && menu.path === pathname;
  const [compact, setCompact] = useState(false);
  const [inFooter, setInFooter] = useState(false);
  const [sectionActive, setSectionActive] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const hasOpened = useRef(false);

  const onHome = pathname === "/";
  const active = onHome ? sectionActive : pathname.startsWith("/work") ? "work" : "";

  const setOpen = useCallback(
    (value: boolean) => setMenu({ open: value, path: window.location.pathname }),
    [],
  );

  const close = useCallback(() => {
    getLenis()?.start();
    setOpen(false);
  }, [setOpen]);

  // Floating-menu mode once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 140);
    const frame = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // While the footer is under the fixed header, fade the brand (and the phone menu button)
  // so they never sit on top of footer content.
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver(([entry]) => setInFooter(entry.isIntersecting), {
      rootMargin: "0px 0px -88% 0px",
    });
    io.observe(footer);
    return () => io.disconnect();
  }, [pathname]);

  // Active section indication (home only).
  useEffect(() => {
    if (!onHome) return;
    const targets = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (targets.length === 0) return;

    // Real Estate sits inside Work, so two sections can be in view: the later one in the menu wins.
    const inView = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) inView.add(entry.target.id);
          else inView.delete(entry.target.id);
        });
        const current = SECTION_IDS.filter((id) => inView.has(id)).pop();
        if (current) setSectionActive(current);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((el) => observer.observe(el));

    const onTop = () => {
      if (window.scrollY < 200) setSectionActive("");
    };
    window.addEventListener("scroll", onTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [onHome]);

  // Full-screen menu: open / close animation, scroll lock, focus handling.
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const reduce = prefersReducedMotion();
    const items = menu.querySelectorAll("[data-menu-item]");
    const fades = menu.querySelectorAll("[data-menu-fade]");

    if (open) {
      hasOpened.current = true;
      getLenis()?.stop();
      gsap.killTweensOf([menu, ...items, ...fades]);
      gsap.set(menu, { visibility: "visible" });
      // Once the menu covers the screen, hide the page behind it so mobile browsers that draw page
      // content under their toolbars / status bar show the menu colour there instead.
      const coverPage = () => document.documentElement.classList.add("menu-open");
      if (reduce) {
        coverPage();
        gsap.set(menu, { y: 0 });
        gsap.set([...items, ...fades], { clearProps: "all" });
      } else {
        gsap
          .timeline()
          .fromTo(menu, { y: "-116vh" }, { y: 0, duration: 0.85, ease: "power4.inOut", onComplete: coverPage })
          .fromTo(
            items,
            { yPercent: 115 },
            { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.07 },
            "-=0.4",
          )
          .fromTo(
            fades,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.06 },
            "<0.25",
          );
      }
      menu.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
      return;
    }

    if (!hasOpened.current) return;
    document.documentElement.classList.remove("menu-open");
    getLenis()?.start();
    gsap.killTweensOf([menu, ...items, ...fades]);
    gsap.to(menu, {
      y: reduce ? 0 : "-116vh",
      duration: reduce ? 0 : 0.75,
      ease: "power4.inOut",
      onComplete: () => {
        gsap.set(menu, { visibility: "hidden" });
      },
    });
    burgerRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Always release the scroll lock (and show the page again) if the component unmounts while open.
  useEffect(() => {
    return () => {
      document.documentElement.classList.remove("menu-open");
      getLenis()?.start();
    };
  }, []);

  // Escape to close.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  function trapFocus(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab") return;
    const focusable = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const current = document.activeElement;
    // The burger (outside the dialog) is the close control, so cycle between it and the links.
    if (e.shiftKey && current === first) {
      e.preventDefault();
      burgerRef.current?.focus();
    } else if (!e.shiftKey && current === last) {
      e.preventDefault();
      burgerRef.current?.focus();
    }
  }

  function trapFromBurger(e: KeyboardEvent<HTMLButtonElement>) {
    if (!open || e.key !== "Tab") return;
    const links = menuRef.current?.querySelectorAll<HTMLElement>("a[href]");
    if (!links || links.length === 0) return;
    e.preventDefault();
    (e.shiftKey ? links[links.length - 1] : links[0]).focus();
  }

  const showBurger = compact || open;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="flex items-center justify-between px-gutter py-5 lg:py-7">
          <div
            className={cn(
              "pointer-events-auto text-white mix-blend-difference transition-opacity duration-300",
              (inFooter || compact) && !open && "pointer-events-none opacity-0",
            )}
          >
            <TransitionLink href="/" className="text-[1.05rem] font-medium tracking-[-0.02em]" aria-label={`${siteConfig.brand} — home`}>
              {siteConfig.brand}
            </TransitionLink>
          </div>

          <nav
            aria-label="Primary"
            className={cn(
              "pointer-events-auto hidden items-center gap-10 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] lg:flex",
              compact && "pointer-events-none -translate-y-6 opacity-0",
            )}
            inert={compact}
          >
            <ul className="flex items-center gap-9 text-white mix-blend-difference">
              {siteConfig.nav.map((item) => (
                <li key={item.id}>
                  <TransitionLink
                    href={item.href}
                    className="nav-link"
                    aria-current={active === item.id ? "true" : undefined}
                  >
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 text-white mix-blend-difference">
              <SocialIconLink network="github" href={siteConfig.contact.github} label="GitHub profile (opens in a new tab)" className="size-10" iconClassName="size-[1.05rem]" />
              <SocialIconLink network="linkedin" href={siteConfig.contact.linkedin} label="LinkedIn profile (opens in a new tab)" className="size-10" iconClassName="size-[1.05rem]" />
            </div>
            <MagneticButton href={siteConfig.contact.whatsappHref} variant="solid" className="min-h-0! px-5! py-2.5! text-sm">
              Let&apos;s Talk
            </MagneticButton>
          </nav>
        </div>
      </header>

      {/* Floating menu button: always on small screens, appears after scrolling on desktop. */}
      <div
        className={cn(
          "fixed right-gutter top-3 z-[70] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] lg:top-5",
          !showBurger && "lg:pointer-events-none lg:scale-50 lg:opacity-0",
          inFooter && !open && "max-lg:pointer-events-none max-lg:scale-75 max-lg:opacity-0",
        )}
      >
        <Magnetic strength={0.4}>
          <button
            ref={burgerRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => (open ? close() : setOpen(true))}
            onKeyDown={trapFromBurger}
            className="relative block size-14 rounded-full bg-accent"
          >
            <span className="burger-line" />
            <span className="burger-line" />
          </button>
        </Magnetic>
      </div>

      {/* Full-screen overlay menu */}
      <div
        id="site-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={!open}
        onKeyDown={trapFocus}
        className="curtain site-menu z-[60] text-paper"
        style={{
          visibility: "hidden",
          transform: "translateY(-116vh)",
          ["--curtain-bg" as string]: "#171717",
        }}
      >
        {/* Content fits the visible screen (dvh); the curtain behind it stays full height (lvh), so
            an app opened from the home screen, or Safari with its bars showing, never cuts off the
            contact links at the bottom. */}
        <div className="flex h-full max-h-[100dvh] flex-col justify-between gap-8 overflow-y-auto overscroll-contain px-gutter pb-[calc(env(safe-area-inset-bottom)+1.75rem)] pt-24 lg:pt-28">
          <ul className="flex flex-col gap-1 lg:gap-2">
            {MENU_ITEMS.map((item, i) => (
              <li key={item.label} className="overflow-hidden">
                <div data-menu-item>
                  <TransitionLink
                    href={item.href}
                    onClick={close}
                    className="group flex items-baseline gap-5 py-1 text-[clamp(2.5rem,min(10vw,8svh),7rem)] font-medium leading-[1] tracking-[-0.045em] transition-colors hover:text-accent"
                    aria-current={active === item.id && item.id !== "" ? "true" : undefined}
                  >
                    <span className="eyebrow w-8 translate-y-[-0.3em] text-mute tabular-nums">
                      {String(i).padStart(2, "0")}
                    </span>
                    {item.label}
                  </TransitionLink>
                </div>
              </li>
            ))}
          </ul>

          <div data-menu-fade className="flex flex-col gap-6 border-t border-line pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-3">
              <span className="eyebrow text-mute">Get in touch</span>
              <a href={siteConfig.contact.emailHref} className="group flex items-center gap-3 text-paper">
                <Mail aria-hidden="true" className="size-4 shrink-0 text-accent" />
                <span className="line-link break-all text-base">{siteConfig.contact.email}</span>
              </a>
              <a href={siteConfig.contact.phoneHref} className="group flex items-center gap-3 text-paper">
                <Phone aria-hidden="true" className="size-4 shrink-0 text-accent" />
                <span className="line-link text-base">{siteConfig.contact.phone}</span>
              </a>
            </div>

            <ul className="flex flex-wrap gap-2 sm:gap-3" aria-label="Social links">
              <li>
                <SocialIconLink network="instagram" href={siteConfig.contact.instagram} label="Instagram profile (opens in a new tab)" className="size-11 sm:size-12" />
              </li>
              <li>
                <SocialIconLink network="whatsapp" href={siteConfig.contact.whatsappHref} label="WhatsApp chat (opens in a new tab)" className="size-11 sm:size-12" />
              </li>
              <li>
                <SocialIconLink network="email" href={siteConfig.contact.emailHref} label="Send an email" className="size-11 sm:size-12" />
              </li>
              <li>
                <SocialIconLink network="github" href={siteConfig.contact.github} label="GitHub profile (opens in a new tab)" className="size-11 sm:size-12" />
              </li>
              <li>
                <SocialIconLink network="linkedin" href={siteConfig.contact.linkedin} label="LinkedIn profile (opens in a new tab)" className="size-11 sm:size-12" />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
