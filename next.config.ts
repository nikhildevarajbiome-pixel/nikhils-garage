import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // WebP only: encoding AVIF on first request took 6–10 s per full-page screenshot, WebP about 1 s.
    formats: ["image/webp"],
    // 90 for client screenshots (small text stays crisp); 75 stays the default for everything else.
    qualities: [75, 90],
    // Screenshot URLs are versioned (?v=), so optimised copies can be cached for a year.
    minimumCacheTTL: 31536000,
    // Allow the ?v= cache-busting query on screenshot URLs (see screensVersion in lib/projects.ts).
    localPatterns: [{ pathname: "/**" }],
  },
};

// Static media that is not versioned: cache for a week, refresh quietly in the background after that.
nextConfig.headers = async () =>
  ["/videos/:path*", "/f1/:path*", "/hero/:path*"].map((source) => ({
    source,
    headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
  }));

export default nextConfig;
