import { ImageResponse } from "next/og";
import { getProject, getProjects } from "@/lib/projects";
import { siteConfig } from "@/lib/site";

export const alt = "Case study";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const background = project?.colors.background ?? "#0d0d0d";
  const foreground = project?.colors.foreground ?? "#f5f5f5";
  const accent = project?.colors.accent ?? "#455ce9";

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
          background: background,
          color: foreground,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, opacity: 0.7 }}>
          <span>{siteConfig.name}</span>
          <span>Case study</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: accent, marginBottom: 20 }}>{project?.industry}</div>
          <div style={{ fontSize: 120, lineHeight: 1, letterSpacing: -4, fontWeight: 600 }}>
            {project?.name ?? "Project"}
          </div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.7 }}>{project?.type}</div>
      </div>
    ),
    size,
  );
}
