import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Allow the ?v= cache-busting query on screenshot URLs (see screensVersion in lib/projects.ts).
    localPatterns: [{ pathname: "/**" }],
  },
};

export default nextConfig;
