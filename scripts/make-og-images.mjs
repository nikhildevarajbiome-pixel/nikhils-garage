/**
 * Link-preview images (WhatsApp, LinkedIn, X) for each case study: the top of the project's
 * desktop screenshot, cropped to 1200x630 JPEG (JPEG because not every preview crawler reads WebP).
 * Writes public/og/<slug>.jpg. Runs after `npm run capture`.
 */
import { readdir, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const screens = path.resolve("public/screens");
const out = path.resolve("public/og");
await mkdir(out, { recursive: true });

for (const slug of await readdir(screens)) {
  const src = path.join(screens, slug, "desktop-hero.webp");
  if (!existsSync(src)) continue;
  await sharp(src)
    .resize(1200, 630, { fit: "cover", position: "top" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(out, `${slug}.jpg`));
  console.log("og", slug);
}
