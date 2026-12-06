import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

/** Lets "Add to Home Screen" (Android/Chrome) use the helmet as the app icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0d0d0d",
    theme_color: "#0d0d0d",
    icons: [
      { src: "/icons/helmet-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/helmet-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/helmet-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
