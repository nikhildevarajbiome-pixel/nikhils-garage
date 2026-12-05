import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} — ${siteConfig.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0d0d0d",
          color: "#f5f5f5",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#a1a1a1" }}>
          <span>{siteConfig.location}</span>
          <span>Portfolio</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, lineHeight: 0.95, letterSpacing: -5, fontWeight: 600 }}>
            {siteConfig.name}
          </div>
          <div style={{ fontSize: 40, color: "#455ce9", marginTop: 28 }}>{siteConfig.role}</div>
        </div>
        <div style={{ fontSize: 28, color: "#a1a1a1" }}>Premium websites and e-commerce platforms</div>
      </div>
    ),
    size,
  );
}
