/**
 * Generates clearly labelled TEMPORARY placeholders for every project screenshot slot.
 * They are not mock-ups of the client sites — each one says it is a placeholder.
 * Real screenshots replace them via `npm run capture`.
 *
 * Usage: npm run placeholders [-- --force]
 */
import { mkdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { projects } from "../lib/projects.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const force = process.argv.includes("--force");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const exists = (p) => access(p).then(() => true, () => false);

function svg({ width, height, project, label, tall }) {
  const { background, foreground, accent } = project.colors;
  const unit = Math.min(width, 1440) / 1440;
  const big = Math.round(88 * unit * (width < 800 ? 1.9 : 1));
  const small = Math.round(22 * unit * (width < 800 ? 1.9 : 1));
  const bands = tall
    ? Array.from({ length: Math.floor(height / (width < 800 ? 1500 : 900)) }, (_, i) => {
        const y = (i + 1) * (width < 800 ? 1500 : 900);
        return `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="${foreground}" stroke-opacity=".18" stroke-width="2"/>
<text x="${40 * unit * (width < 800 ? 1.9 : 1)}" y="${y + small * 2}" font-size="${small}" fill="${foreground}" fill-opacity=".5" font-family="Inter, sans-serif" letter-spacing="3">PLACEHOLDER · SECTION ${i + 2}</text>`;
      }).join("\n")
    : "";
  const cy = tall ? (width < 800 ? 700 : 450) : height / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="100%" height="100%" fill="${background}"/>
<rect x="0" y="0" width="100%" height="${Math.round(10 * unit * (width < 800 ? 1.9 : 1))}" fill="${accent}"/>
<g stroke="${foreground}" stroke-opacity=".07" stroke-width="1">
${Array.from({ length: 12 }, (_, i) => `<line x1="${(i * width) / 12}" y1="0" x2="${(i * width) / 12}" y2="${height}"/>`).join("")}
</g>
${bands}
<text x="${width / 2}" y="${cy - big * 0.9}" text-anchor="middle" font-size="${small}" letter-spacing="6" fill="${accent}" font-family="Inter, sans-serif" font-weight="600">PLACEHOLDER — REAL SCREENSHOT PENDING</text>
<text x="${width / 2}" y="${cy + big * 0.3}" text-anchor="middle" font-size="${big}" fill="${foreground}" font-family="Inter, sans-serif" font-weight="600" letter-spacing="-3">${esc(project.name)}</text>
<text x="${width / 2}" y="${cy + big * 0.3 + small * 2.2}" text-anchor="middle" font-size="${small}" fill="${foreground}" fill-opacity=".65" font-family="Inter, sans-serif">${esc(label)} · ${width}×${height}</text>
<text x="${width / 2}" y="${cy + big * 0.3 + small * 4}" text-anchor="middle" font-size="${small}" fill="${foreground}" fill-opacity=".45" font-family="Inter, sans-serif">Run "npm run capture" to replace this file</text>
</svg>`;
}

const slots = (project) => [
  { file: "desktop-hero", ...project.screens.desktopHero, label: "Desktop hero" },
  { file: "mobile-hero", ...project.screens.mobileHero, label: "Mobile hero" },
  { file: "desktop-full", ...project.screens.desktopFull, label: "Desktop full page", tall: true },
  { file: "mobile-full", ...project.screens.mobileFull, label: "Mobile full page", tall: true },
  ...project.screens.features.map((shot, i) => ({ file: `feature-${i + 1}`, ...shot, label: `Feature section ${i + 1}` })),
];

let written = 0;
let skipped = 0;
for (const project of projects) {
  const dir = path.join(root, "public", "projects", project.slug);
  await mkdir(dir, { recursive: true });
  for (const slot of slots(project)) {
    const out = path.join(dir, `${slot.file}.webp`);
    if (!force && (await exists(out))) {
      skipped++;
      continue;
    }
    const markup = svg({ width: slot.width, height: slot.height, project, label: slot.label, tall: slot.tall });
    await sharp(Buffer.from(markup)).webp({ quality: 80 }).toFile(out);
    written++;
  }
}
console.log(`Placeholders written: ${written}, existing kept: ${skipped}`);
