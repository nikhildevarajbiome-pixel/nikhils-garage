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
  /** Cinematic backdrop clip. Files live in public/videos/<slug>/. */
  video: ProjectVideo;
  colors: ProjectColors;
  typeface: "sans" | "serif";
  featured: boolean;
  /** Shown only in the horizontal project gallery (still has its own case-study page). */
  galleryOnly: boolean;
  /** Left out of the horizontal gallery (e.g. already shown first in the featured stack). */
  hideInGallery: boolean;
  /** Shown only in the featured stack: no case-study page, gallery card or directory row. */
  featuredOnly: boolean;
  /** Label for the live-site button in the featured stack. */
  linkLabel: string;
  order: number;
  status: ProjectStatus;
}

type ProjectRecord = Omit<Project, "screens" | "domain" | "video" | "galleryOnly" | "hideInGallery" | "featuredOnly" | "linkLabel"> & {
  galleryOnly?: boolean;
  hideInGallery?: boolean;
  featuredOnly?: boolean;
  linkLabel?: string;
  /** Text for the browser frame's address bar, when it should not be the URL's hostname. */
  displayDomain?: string;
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
    id: "sadharma",
    videoQuery: "software developers coding office technology",
    slug: "sadharma",
    name: "Sadharma",
    url: "https://www.sadharma.site",
    screensVersion: 2,
    industry: "Software & Digital Products",
    type: "Digital studio website",
    summary:
      "The website for Sadharma, a Bengaluru digital product design and software engineering company, presenting its four disciplines, twelve services, live work and interactive product concepts.",
    overview:
      "Sadharma designs and builds the websites, stores, apps and business systems that companies run on. Its website introduces the studio, sets out twelve services across Digital Experiences, Business Engineering, Intelligent Technology and Design & Growth, shows live client work, and demonstrates app, CRM and ERP concepts before inviting visitors to start a project.",
    designApproach:
      "A clean, editorial layout with a cinematic intro and scroll-driven reveals gives the studio the feel of a design house, while clear paths to the work, the services and \"Start a Project\" keep it practical.",
    features: [
      "Cinematic intro and hero",
      "Four disciplines, twelve services",
      "Live project showcase",
      "Interactive app, CRM and ERP concepts",
      "Industries and about pages",
      "WhatsApp, call and email contact",
      "Responsive design",
    ],
    // Live check of https://www.sadharma.site: intro animation, capabilities (4 disciplines / 12 services),
    // live Seema Enterprises showcase, "Concept · Demonstration" mobile app and CRM/ERP mock-ups, WhatsApp/Call/Email.
    unverifiedFeatures: [],
    technologies: [],
    colors: { background: "#0B0A24", foreground: "#F4F4FA", accent: "#7B6CFF" },
    typeface: "sans",
    featured: false,
    order: 0,
    status: "live",
  },
  {
    id: "printline-systems",
    videoQuery: "offset printing press paper print shop",
    slug: "printline-systems",
    name: "Printline Systems",
    url: "https://www.printlinesystems.com",
    screensVersion: 2,
    industry: "Printing & Publishing",
    type: "Print house website",
    summary:
      "The website for Printline Systems, a Bengaluru print house since 2012, with a CMYK plate-registration intro, seventeen services in six categories, its offset press, selected printed work and quote enquiries.",
    overview:
      "Printline Systems is a print house in Prakashnagar, Bengaluru, established in 2012. Its website introduces the press floor and its Komori Lithrone 426 four-colour offset press, sets out seventeen services from business cards and brochures to books, packaging and finishing, shows printed work for well-known clients, and turns visits into quote requests by phone, email or WhatsApp.",
    designApproach:
      "A print-inspired design built on paper tones and the four process colours: a cyan, magenta, yellow and black registration intro, crisp editorial type and numbered sections make the site feel like a well-made printed piece.",
    features: [
      "CMYK plate-registration intro",
      "Seventeen services in six categories",
      "Infrastructure and offset press showcase",
      "Selected printed work",
      "Client wall",
      "Quote enquiries by phone, email and WhatsApp",
      "Responsive design",
    ],
    // Live check of https://www.printlinesystems.com: skippable CMYK intro, 17 services / 6 categories, Komori Lithrone 426
    // infrastructure, selected work (Malabar Gold, Mercedes-Benz, Toyota, Gardler), clients, Get a quote, tel/mailto/WhatsApp.
    unverifiedFeatures: [],
    technologies: [],
    // site theme-colour #101010; paper #F4F2EB; process magenta #EC008C.
    colors: { background: "#101010", foreground: "#F4F2EB", accent: "#EC008C" },
    typeface: "sans",
    featured: false,
    // Sits right after Sadharma, ahead of the featured projects.
    order: 0.5,
    status: "live",
  },
  {
    id: "seema-enterprises",
    videoQuery: "electronics store shopping technology gadgets",
    slug: "seema-enterprises",
    name: "Seema Enterprises",
    url: "https://seemaenterpries.com",
    screensVersion: 3,
    // Already leads the featured stack, so it is not repeated at the start of the gallery.
    hideInGallery: true,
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
    screensVersion: 4,
    // Already shown in the featured stack, so it is not repeated in the gallery.
    hideInGallery: true,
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
    // Featured slot 03 only: opens the live tour, no case-study page.
    id: "virtual-tour",
    videoQuery: "aerial city apartment buildings",
    slug: "virtual-tour",
    name: "3D Virtual Tour",
    url: "https://madan-3d-virtual-tour.netlify.app",
    displayDomain: "3D Virtual Tour",
    featuredOnly: true,
    linkLabel: "Open Virtual Tour",
    industry: "Real Estate",
    type: "Property virtual tour",
    summary:
      "A virtual tour of an apartment project, with 360° drone views, floor plans and the view from each floor group.",
    overview:
      "An interactive tour of an apartment project. Visitors look around the site from drone height, pick a floor group and tap a unit on the floor plan to see its view.",
    designApproach: "The view fills the screen, with floors, units and viewpoints one tap away.",
    features: ["360° drone views", "Floor plans with tappable units", "View from each floor group"],
    unverifiedFeatures: [],
    technologies: [],
    colors: { background: "#15232B", foreground: "#F1EEE4", accent: "#E5BD55" },
    typeface: "sans",
    featured: true,
    order: 3,
    status: "live",
  },
  {
    id: "krishna-vaibhav",
    videoQuery: "indian restaurant kitchen food serving",
    slug: "krishna-vaibhav",
    name: "Shri Krishna Vaibhav",
    url: "https://krishnavaibhav.food",
    screensVersion: 3,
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
    featured: false,
    order: 3,
    status: "live",
  },
  {
    id: "sdm-car-care",
    videoQuery: "car detailing polishing wash",
    slug: "sdm-car-care",
    name: "SDM Car Care",
    url: "https://sdmcarcare.site",
    screensVersion: 2,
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
    screensVersion: 2,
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
    screensVersion: 2,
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
    id: "seema-corporate",
    videoQuery: "electronics showroom retail store",
    slug: "seema-corporate",
    name: "Seema Enterprises Corporate",
    url: "https://www.seementerprise.com",
    screensVersion: 2,
    industry: "Electronics Retail",
    type: "Corporate business website",
    summary:
      "The corporate website for a Bengaluru multi-brand electronics and mobile retailer, presenting the company, its leadership, the brands it carries and its network of stores.",
    overview:
      "Alongside its online store, Seema Enterprises needed a corporate home for the company itself. The site introduces the business and its leadership, shows the brands it carries across phones, audio, computing and TVs, lists its Bengaluru showrooms and links through to the e-store for live stock and pricing.",
    designApproach:
      "A clean corporate layout leads with trust — genuine products, GST invoicing and store pickups — and keeps the two main paths clear: visit a showroom, or shop online.",
    features: [
      "Company and leadership profile",
      "Brands by category",
      "Store locator for Bengaluru showrooms",
      "Showroom video stories",
      "Link-through to the online store",
      "Contact and customer care details",
      "Responsive corporate design",
    ],
    // Live check of https://www.seementerprise.com: About, Leadership, Brands, Products, Our Stores (12), Contact,
    // video stories, "Shop Online" links. Reviews section is a placeholder, so not claimed.
    unverifiedFeatures: [],
    technologies: [],
    colors: { background: "#0E1426", foreground: "#F2F4FA", accent: "#5B7CFF" },
    typeface: "sans",
    featured: false,
    order: 7,
    status: "live",
  },
  {
    id: "ds-car-spa",
    videoQuery: "car wash foam detailing",
    slug: "ds-car-spa",
    name: "DS Car Spa",
    url: "https://ds-car-spa.vercel.app",
    screensVersion: 2,
    industry: "Automotive",
    type: "Car wash and detailing website",
    summary:
      "A premium car wash and detailing website with a service showcase, packages, a gallery and WhatsApp appointment booking.",
    overview:
      "DS Car Spa is a car washing and detailing studio in Kamakshipalya, Bengaluru. The website lays out its services — auto detailing, automatic washing, polishing, waxing, window and interior cleaning — alongside packages and a gallery, with appointments booked on WhatsApp.",
    designApproach:
      "A deep navy, showroom-style presentation lets the finish of the cars speak, with a Book Appointment call to action always within reach.",
    features: [
      "Premium hero section",
      "Service showcase",
      "Service packages",
      "Gallery",
      "WhatsApp appointment booking",
      "Responsive design",
    ],
    unverifiedFeatures: [],
    technologies: [],
    // site theme-colour #07101F.
    colors: { background: "#07101F", foreground: "#F2F5FA", accent: "#E0393E" },
    typeface: "sans",
    featured: false,
    order: 8,
    status: "live",
  },
  {
    id: "fabwoven",
    videoQuery: "woven fabric textile weaving handmade",
    slug: "fabwoven",
    name: "Fabwoven",
    url: "https://fab-woven-website-project.vercel.app",
    screensVersion: 2,
    industry: "Fashion & Accessories",
    type: "Upcycled accessories brand website",
    summary:
      "A brand website for upcycled woven accessories — handbags, gifting bags, bottle carriers, organizers, slings and pouches — with collections, the material story and enquiries for individuals and corporate gifting.",
    overview:
      "Fabwoven turns material that would be thrown away into woven accessories made to be carried, gifted and kept. The website introduces the brand, presents six product categories and a featured collection, explains how the pieces are made and takes enquiries from individuals, corporate gifting and bulk buyers.",
    designApproach:
      "An editorial layout in deep green with generous type and space gives the brand a calm, considered feel that suits its upcycling story.",
    features: [
      "Brand story",
      "Featured collection",
      "Six product categories",
      "Innovation and material story",
      "Sustainability section",
      "Enquiry form for individuals, corporate gifting and bulk orders",
      "Responsive design",
    ],
    // Live site still carries placeholder copy and products (marked for "Phase 2"), hence in-progress.
    unverifiedFeatures: [],
    technologies: [],
    // site theme-colour #1e3b2f.
    colors: { background: "#F3EEE3", foreground: "#1E3B2F", accent: "#5E8B4E" },
    typeface: "sans",
    featured: false,
    order: 9,
    status: "in-progress",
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
    order: 10,
    screensVersion: 3,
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
      // Captured at 2x so it stays sharp on high-density and scaled (125%/150%) screens.
      width: 2880,
      height: 1800,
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
  .map(({ featureShots = 3, videoQuery, hidden, screensVersion = 1, galleryOnly = false, hideInGallery = false, featuredOnly = false, linkLabel = "Visit Live Website", displayDomain, ...record }) => ({
    ...record,
    galleryOnly,
    hideInGallery,
    featuredOnly,
    linkLabel,
    domain: displayDomain ?? hostname(record.url),
    screens: buildScreens(record.slug, record.name, featureShots, screensVersion),
    video: buildVideo(record.slug, videoQuery),
  }))
  .sort((a, b) => a.order - b.order);

/** Every project with its own case-study page. */
export function getProjects(): Project[] {
  return projects.filter((p) => !p.featuredOnly);
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured && !p.galleryOnly);
}

/** Projects shown in the horizontal gallery. */
export function getGalleryProjects(): Project[] {
  return getProjects().filter((p) => !p.hideInGallery);
}

/** Projects listed in the "All work" directory (everything except gallery-only projects). */
export function getDirectoryProjects(): Project[] {
  return getProjects().filter((p) => !p.galleryOnly);
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}

export function getNextProject(slug: string): Project {
  const all = getProjects();
  const index = all.findIndex((p) => p.slug === slug);
  return all[(index + 1) % all.length];
}

export function formatIndex(n: number): string {
  return String(n).padStart(2, "0");
}
