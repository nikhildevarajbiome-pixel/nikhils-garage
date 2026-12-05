/**
 * Central site configuration.
 * The permanent brand name and canonical domain are not final — change them here only.
 */

const WHATSAPP_NUMBER = "917760710682";
const WHATSAPP_MESSAGE =
  "Hi Nikhil, I came across your portfolio and would like to discuss a website development project.";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = explicit || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

export const siteConfig = {
  /** Temporary brand name — configurable. */
  brand: "Nikhil Devaraj",
  name: "Nikhil Devaraj",
  role: "Full-Stack Developer & Digital Creator",
  location: "Bengaluru, India",
  timeZone: "Asia/Kolkata",
  /** Canonical origin. Set NEXT_PUBLIC_SITE_URL once a domain is purchased. */
  url: resolveSiteUrl(),
  title: "Nikhil Devaraj — Full-Stack Developer & Creative Web Designer",
  description:
    "Independent full-stack web developer based in Bengaluru, creating premium business websites, e-commerce platforms and modern digital experiences.",
  hero: {
    headline: "Building digital experiences that make businesses stand out.",
    support: "Independent Full-Stack Developer & Digital Creator based in Bengaluru, India.",
  },
  contact: {
    email: "nikhildmdevraj@gmail.com",
    emailHref: "mailto:nikhildmdevraj@gmail.com",
    phone: "+91 7760710682",
    phoneHref: "tel:+917760710682",
    whatsappNumber: WHATSAPP_NUMBER,
    whatsappMessage: WHATSAPP_MESSAGE,
    whatsappHref: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`,
    instagram: "https://www.instagram.com/nikhil_devaraj__/",
    instagramHandle: "@nikhil_devaraj__",
    github: "https://github.com/nikhildevarajbiome-pixel",
    githubHandle: "nikhildevarajbiome-pixel",
    linkedin: "https://www.linkedin.com/in/nikhil-dm-6206b335a",
    linkedinHandle: "nikhil-dm-6206b335a",
  },
  /**
   * Set to true only if public/screens/ holds illustrative images instead of real
   * screenshots; it shows a small "Illustrative preview" label on the device frames.
   * The current images are real screenshots captured with `npm run capture`.
   */
  previewsAreIllustrative: false,
  nav: [
    { label: "Work", href: "/#work", id: "work" },
    { label: "About", href: "/#about", id: "about" },
    { label: "Services", href: "/#services", id: "services" },
    { label: "Contact", href: "/#contact", id: "contact" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
