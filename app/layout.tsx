import type { Metadata, Viewport } from "next";
import { Inter_Tight, Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Loader from "@/components/animations/Loader";
import Cursor from "@/components/animations/Cursor";
import PageTransition from "@/components/animations/PageTransition";
import SmoothScroll from "@/components/animations/SmoothScroll";
import Footer from "@/components/layout/Footer";
import Navigation from "@/components/layout/Navigation";
import { siteConfig } from "@/lib/site";
import { SERVICES } from "@/lib/services";

const sans = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

/* Noto Sans regional faces for the opening greetings, so Hindi, Kannada, Telugu and Tamil render
   identically on iPhone, Android and desktop. Each file holds only the letters of its greeting
   (1-4 KB instead of 15-53 KB): after changing a greeting in Loader.tsx, rebuild its file from
   the full Noto Sans font (weight 500) with
   pyftsubset font.woff2 --text="<greeting>" --layout-features='*' --flavor=woff2. */
const devanagari = localFont({
  src: "./fonts/greeting-devanagari.woff2",
  weight: "500",
  variable: "--font-noto-devanagari",
  display: "swap",
  adjustFontFallback: false,
});
const kannada = localFont({
  src: "./fonts/greeting-kannada.woff2",
  weight: "500",
  variable: "--font-noto-kannada",
  display: "swap",
  adjustFontFallback: false,
});
const telugu = localFont({
  src: "./fonts/greeting-telugu.woff2",
  weight: "500",
  variable: "--font-noto-telugu",
  display: "swap",
  adjustFontFallback: false,
});
const tamil = localFont({
  src: "./fonts/greeting-tamil.woff2",
  weight: "500",
  variable: "--font-noto-tamil",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0d",
  colorScheme: "dark",
  viewportFit: "cover",
};

/**
 * Runs before first paint:
 *  - adds .js / .motion so reveal elements are only hidden when JS runs and motion is allowed
 *  - decides whether the loader plays (first visit of the session only)
 */
const bootScript = `(function(){var d=document.documentElement;try{
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
d.classList.add('js');if(!reduce)d.classList.add('motion');
var seen=false;try{seen=!!sessionStorage.getItem('nd-loader')}catch(e){}
d.dataset.loader=(reduce||seen)?'skip':'show';
}catch(e){d.dataset.loader='skip'}})();`;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteConfig.url}/#person`,
      name: siteConfig.name,
      jobTitle: siteConfig.role,
      url: siteConfig.url,
      email: siteConfig.contact.email,
      telephone: siteConfig.contact.phone,
      address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
      sameAs: [siteConfig.contact.instagram],
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      description: siteConfig.description,
      inLanguage: "en-IN",
      publisher: { "@id": `${siteConfig.url}/#person` },
    },
    {
      // Lets search engines match the site to local searches such as "web developer Bengaluru".
      "@type": "ProfessionalService",
      "@id": `${siteConfig.url}/#business`,
      name: `${siteConfig.name} — Web Development`,
      url: siteConfig.url,
      image: `${siteConfig.url}/icons/app-512.png`,
      description: siteConfig.description,
      email: siteConfig.contact.email,
      telephone: siteConfig.contact.phone,
      priceRange: "₹₹",
      address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressRegion: "Karnataka", addressCountry: "IN" },
      areaServed: [
        { "@type": "City", name: "Bengaluru" },
        { "@type": "Country", name: "India" },
      ],
      founder: { "@id": `${siteConfig.url}/#person` },
      sameAs: [siteConfig.contact.instagram],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Web development services",
        itemListElement: SERVICES.map((service) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: service.title, description: service.description },
        })),
      },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${devanagari.variable} ${kannada.variable} ${telugu.variable} ${tamil.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{`.loader{display:none!important}html[data-loader=show]{overflow:auto!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <PageTransition>
          <Navigation />
          <main id="main">{children}</main>
          <Footer />
        </PageTransition>
        <Loader />
        <Cursor />
        <SmoothScroll />
      </body>
    </html>
  );
}
