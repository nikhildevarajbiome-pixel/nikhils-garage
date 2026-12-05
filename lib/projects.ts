/**
 * Centralised, typed project data.
 *
 * - Add another project by appending one record to `records` (and dropping
 *   screenshots into public/screens/<slug>/ — `npm run capture` does this).
 * - This file uses erasable TypeScript only, so scripts/capture-projects.mjs can
 *   import it directly with Node's built-in type stripping (Node >= 22.18).
 * - Colours are PRESENTATION colours for the portfolio. Where a value is marked
 *   "site theme-colour" it was read from the live site's <meta name="theme-color">;
 *   the rest are chosen to suit the brief and should be confirmed against each brand.
 */

export type ProjectStatus = "live" | "in-progress" | "archived";

export interface Screenshot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProjectScreens {
  desktopHero: Screenshot;
  mobileHero: Screenshot;
  desktopFull: Screenshot;
  mobileFull: Screenshot;
  features: Screenshot[];
}

export interface ProjectVideo {
  /** Desktop clip (720p-class, H.264, no audio). */
  src: string;
  /** Lighter clip served to narrow screens. */
  mobileSrc: string;
  poster: string;
  /** Search phrase used by `npm run videos:fetch` to find an industry-specific royalty-free clip. */
  query: string;
}

export interface ProjectColors {
  background: string;
  foreground: string;
  accent: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  url: string;
  domain: string;
  industry: string;
  type: string;
  summary: string;
  overview: string;
  designApproach: string;
  /** Features shown on the site. */
  features: string[];
  /** Features from the brief that could not be confirmed on the live site. Not displayed. */
  unverifiedFeatures: string[];
  /** Only list technologies that have been verified. Empty = block hidden. */
  technologies: string[];
  screens: ProjectScreens;
  /** Cinematic backdrop clip. Files live in public/videos/<slug>/ (placeholders until real footage is added). */
  video: ProjectVideo;
  colors: ProjectColors;
  typeface: "sans" | "serif";
  featured: boolean;
  /** Shown only in the horizontal project gallery (still has its own case-study page). */
  galleryOnly: boolean;
  order: number;
  status: ProjectStatus;
}

type ProjectRecord = Omit<Project, "screens" | "domain" | "video" | "galleryOnly"> & {
  galleryOnly?: boolean;
  featureShots?: number;
  videoQuery: string;
  /** Set to true to keep a project in the data but leave it off the site. */
  hidden?: boolean;
  /**
   * Bump after re-capturing this project's screenshots. Image URLs carry it (?v=2), so
   * browsers and Vercel's image cache fetch the new files instead of serving old copies.
   */
  screensVersion?: number;
};

const records: ProjectRecord[] = [
  {
    id: "seema-enterprises",
    videoQuery: "electronics store shopping technology gadgets",
    slug: "seema-enterprises",
    name: "Seema Enterprises",
    url: "https://seemaenterpries.com",
    screensVersion: 2,
    industry: "Electronics & E-commerce",
    type: "Full-stack e-commerce platform",
    summary:
      "A full-stack e-commerce platform for an electronics business, with a product catalogue, search and filtering, cart, wishlist and a custom admin dashboard.",
    overview:
      "Seema Enterprises is an electronics business with a full-stack online store. The platform covers the shopper journey — browsing a product catalogue, searching and filtering, managing a cart and wishlist, and choosing product variants — alongside a custom admin dashboard for inventory and order management.",
    designApproach:
      "The storefront is built around quick product discovery on any screen size, while the admin side is built for day-to-day operations: keeping stock accurate and orders moving.",
    features: [
      "Product catalogue",
      "Product search and filtering",
      "Shopping cart",
      "Wishlist",
      "Product variants",
      "Inventory management",
      "Custom admin dashboard",
      "Order management",
    ],
    // Live-site check could only read the page's meta description (catalogue + branch directory);
    // the storefront features above are as supplied by the developer. Payment integration is deliberately not claimed.
    unverifiedFeatures: [],
    technologies: [],
    colors: { background: "#0E1426", foreground: "#F2F4FA", accent: "#5B7CFF" },
    typeface: "sans",
    featured: true,
    order: 1,
    status: "live",
  },
  {
    id: "beauty-trendz",
    videoQuery: "hair salon styling beauty",
    slug: "beauty-trendz",
    name: "Beauty Trendz",
    url: "https://beautytrendz.in",
    screensVersion: 2,
    industry: "Beauty & Wellness",
    type: "Premium salon website",
    summary:
      "A premium unisex salon website in champagne gold and white, with an interactive service-menu flipbook, Instagram reels and WhatsApp appointment booking.",
    overview:
      "Beauty Trendz Unisex Salon needed a website that feels as polished as the salon itself. The site presents separate men's and women's service menus through an interactive flipbook, showcases the salon's Instagram reels and before-and-after work, and sends appointment requests straight to WhatsApp.",
    designApproach:
      "A champagne gold and white palette keeps the experience light and refined. Cinematic imagery sets the tone, and booking stays one tap away on every screen size.",
    features: [
      "Cinematic hero video",
      "Interactive service menu flipbook",
      "Men's and women's service menus",
      "Instagram reels showcase",
      "WhatsApp appointment booking",
      "Before-and-after presentation",
      "Responsive premium design",
    ],
    // Live check of https://beautytrendz.in found: hero video (/1.mp4), before/after slider (labelled illustrative),
    // men's and women's book-style menus, Instagram reels, WhatsApp booking links. Features are as supplied.
    unverifiedFeatures: [],
    technologies: [],
    colors: { background: "#EFE6D6", foreground: "#2A2218", accent: "#B8975A" },
    typeface: "serif",
    featured: true,
    order: 2,
    status: "live",
  },
  {
    id: "krishna-vaibhav",
    videoQuery: "indian restaurant kitchen food serving",
    slug: "krishna-vaibhav",
    name: "Shri Krishna Vaibhav",
    url: "https://krishnavaibhav.food",
    screensVersion: 2,
    industry: "Restaurant & Hospitality",
    type: "Restaurant and party hall website",
    summary:
      "A restaurant and party hall website in forest green and gold, built around an interactive menu flipbook, a photo gallery, a party hall presentation and customer reviews.",
    overview:
      "Shri Krishna Vaibhav is a pure vegetarian restaurant and party hall in Bengaluru. The website presents the menu as an interactive flipbook, shows the restaurant and the hall through a photo gallery, collects guest reviews, and keeps WhatsApp and contact details within reach.",
    designApproach:
      "Forest green and gold give the site a warm, celebratory character that suits both everyday dining and larger events, with the menu and party hall as the two clear paths for visitors.",
    features: [
      "Interactive restaurant menu flipbook",
      "Restaurant gallery",
      "Party hall presentation",
      "Customer reviews",
      "WhatsApp and contact integration",
    ],
    // Live check: hero is a still image (no video found); no dedicated catering section found.
    unverifiedFeatures: ["Cinematic hero video", "Catering showcase"],
    technologies: [],
    // site theme-colour #202A25 (dark green-charcoal) used as the base.
    colors: { background: "#1B2B22", foreground: "#F3EBD3", accent: "#D4AF37" },
    typeface: "serif",
    featured: true,
    order: 3,
    status: "live",
  },
  {
    id: "sdm-car-care",
    videoQuery: "car detailing polishing wash",
    slug: "sdm-car-care",
    name: "SDM Car Care",
    url: "https://sdmcarcare.site",
    industry: "Automotive",
    type: "Premium car detailing website",
    summary:
      "A premium car detailing website with a cinematic hero, a service showcase, vehicle-based service packages, customer reviews and WhatsApp enquiries.",
    overview:
      "SDM Car Care is a car care and detailing workshop in Bengaluru. The website leads with a cinematic hero, lays out the detailing and protection services, lets visitors pick packages by vehicle size, shows customer reviews, and routes enquiries to WhatsApp.",
    designApproach:
      "A dark, high-contrast presentation keeps the focus on the cars and the craft, while clear calls to action make it quick to call, message on WhatsApp or find the workshop.",
    features: [
      "Cinematic hero section",
      "Car detailing service showcase",
      "Vehicle-based service packages",
      "Customer reviews",
      "WhatsApp enquiries",
      "Responsive design",
    ],
    // Live check: no before-and-after comparison found (gallery of workshop photos only).
    unverifiedFeatures: ["Before-and-after presentation"],
    technologies: [],
    // site theme-colour #12151a.
    colors: { background: "#12151A", foreground: "#F5F5F5", accent: "#E8402F" },
    typeface: "sans",
    featured: false,
    order: 4,
    status: "live",
  },
  {
    id: "kn-construction",
    videoQuery: "construction site building architecture",
    slug: "kn-construction",
    name: "KN Construction",
    url: "https://knconstruction.site",
    industry: "Construction & Real Estate",
    type: "Corporate business website",
    summary:
      "A corporate website presenting construction, real estate and renovation services, with business enquiries and direct contact built in.",
    overview:
      "KN Construction and Builders is a Bengaluru company offering construction, property and building-material services. The corporate website presents each service area clearly and turns visits into enquiries through direct contact and WhatsApp.",
    designApproach:
      "A restrained, corporate layout puts the services first and builds trust through clear structure, with contact options available throughout the page.",
    features: [
      "Corporate service presentation",
      "Construction services",
      "Real estate services",
      "Renovation services",
      "Business enquiries",
      "Contact integration",
      "Responsive corporate design",
    ],
    unverifiedFeatures: [],
    technologies: [],
    // site theme-colour #101D2E (dark navy).
    colors: { background: "#101D2E", foreground: "#F1F3F6", accent: "#E2A83B" },
    typeface: "sans",
    featured: false,
    order: 5,
    status: "live",
  },
  {
    id: "brindavana",
    videoQuery: "banquet hall catering buffet celebration",
    slug: "brindavana",
    name: "Brindavana",
    url: "https://brindavana.food",
    industry: "Restaurant & Hospitality",
    type: "Restaurant and party hall website",
    summary:
      "A restaurant and party hall website with a searchable menu, catering information, a party hall presentation and WhatsApp enquiries.",
    overview:
      "Brindavana is a vegetarian restaurant and party hall in Bengaluru. The website brings the restaurant menu, food categories, catering information and the party hall together on one page, with a searchable menu and WhatsApp enquiries for event bookings.",
    designApproach:
      "A single, easy-to-scan page keeps everything within reach: browse or search the menu, look through the hall, and send an enquiry in a tap.",
    features: [
      "Restaurant menu",
      "Catering menu",
      "Menu search",
      "Party hall presentation",
      "Food categories",
      "WhatsApp enquiries",
      "Responsive design",
    ],
    unverifiedFeatures: [],
    technologies: [],
    colors: { background: "#2A1410", foreground: "#F6EBDD", accent: "#EBA24E" },
    typeface: "serif",
    featured: false,
    order: 6,
    status: "live",
  },
  {
    id: "yoga-sattva",
    videoQuery: "yoga meditation sunrise stretching studio",
    slug: "yoga-sattva",
    name: "Yoga Sattva",
    url: "https://yogsattva.shop",
    industry: "Yoga, Health & Wellness",
    type: "Yoga studio website",
    summary:
      "A calm, single-page website for a yoga studio offering personalised classes across India and online, with a hero video, a ten-practice class listing, an interactive Yoga Flow Challenge and a simple enquiry form.",
    overview:
      "Yog Sattva offers personalised yoga — from Hatha, Vinyasa and Ashtanga to yin, restorative, therapeutic and prenatal practice — in person across several Indian cities and online. The website introduces the studio with a hero video, lists the classes, answers common questions and makes it easy to get in touch to book a trial.",
    designApproach:
      "A soft, breathable layout in natural tones keeps the focus on calm and movement. Every class leads straight to a single enquiry form, so booking a trial is never more than a tap away.",
    features: [
      "Hero video",
      "Class listing with ten practices",
      "Interactive Yoga Flow Challenge",
      "Enquiry form with online or in-person choice",
      "Pricing and plans by email or WhatsApp",
      "FAQ section",
      "Book a Trial call to action",
      "Responsive layout",
    ],
    // Live check of https://yogsattva.shop found: hero video, ten classes, Yoga Flow Challenge game, enquiry form,
    // 11-question FAQ, "Book a Trial" button, pricing handled via email/WhatsApp (no prices listed). No e-commerce or online payment visible.
    unverifiedFeatures: [],
    technologies: [],
    colors: { background: "#D9E2D0", foreground: "#1D2B22", accent: "#5F8A5E" },
    typeface: "serif",
    featured: false,
    order: 7,
    // Appears only as the last card of the project gallery, not in the featured stack or directory.
    galleryOnly: true,
    screensVersion: 2,
    status: "live",
  },
];

function buildScreens(slug: string, name: string, featureShots: number, version: number): ProjectScreens {
  const base = `/screens/${slug}`;
  const v = `?v=${version}`;
  return {
    desktopHero: {
      src: `${base}/desktop-hero.webp${v}`,
      alt: `${name} website — desktop screenshot`,
      width: 1440,
      height: 900,
    },
    mobileHero: {
      src: `${base}/mobile-hero.webp${v}`,
      alt: `${name} website — mobile screenshot`,
      width: 780,
      height: 1688,
    },
    // Full-page images vary in height; width/height only reserve an aspect ratio. Layout uses height:auto.
    desktopFull: {
      src: `${base}/desktop-full.webp${v}`,
      alt: `${name} website — full desktop page`,
      width: 1440,
      height: 3600,
    },
    mobileFull: {
      src: `${base}/mobile-full.webp${v}`,
      alt: `${name} website — full mobile page`,
      width: 780,
      height: 6000,
    },
    features: Array.from({ length: featureShots }, (_, i) => ({
      src: `${base}/feature-${i + 1}.webp${v}`,
      alt: `${name} website — section ${i + 1}`,
      width: 1440,
      height: 900,
    })),
  };
}

function buildVideo(slug: string, query: string): ProjectVideo {
  const base = `/videos/${slug}`;
  return {
    src: `${base}/hero.mp4`,
    mobileSrc: `${base}/hero-mobile.mp4`,
    poster: `${base}/poster.webp`,
    query,
  };
}

function hostname(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export const projects: Project[] = records
  .filter((record) => !record.hidden)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  .map(({ featureShots = 3, videoQuery, hidden, screensVersion = 1, galleryOnly = false, ...record }) => ({
    ...record,
    galleryOnly,
    domain: hostname(record.url),
    screens: buildScreens(record.slug, record.name, featureShots, screensVersion),
    video: buildVideo(record.slug, videoQuery),
  }))
  .sort((a, b) => a.order - b.order);

export function getProjects(): Project[] {
  return projects;
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured && !p.galleryOnly);
}

/** Projects listed in the "All work" directory (everything except gallery-only projects). */
export function getDirectoryProjects(): Project[] {
  return projects.filter((p) => !p.galleryOnly);
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): Project {
  const index = projects.findIndex((p) => p.slug === slug);
  return projects[(index + 1) % projects.length];
}

export function formatIndex(n: number): string {
  return String(n).padStart(2, "0");
}
