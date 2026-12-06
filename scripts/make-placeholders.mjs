/**
 * Builds tiny blurred previews (inline base64 WebP, ~200–600 bytes each) for every screenshot in
 * public/screens/<slug>/, written to lib/screen-placeholders.json. next/image shows them instantly
 * while the real screenshot loads. Run after capturing:  node scripts/make-placeholders.mjs
 */
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const screens = path.join(root, "public", "screens");
const out = {};

for (const slug of (await readdir(screens)).sort()) {
  for (const file of (await readdir(path.join(screens, slug))).sort()) {
    if (!file.endsWith(".webp")) continue;
    const full = file.includes("-full");
    // Full-page shots are very tall: keep only the top so the preview matches what is shown first.
    const img = sharp(path.join(screens, slug, file));
    const { width = 1, height = 1 } = await img.metadata();
    const crop = full ? img.extract({ left: 0, top: 0, width, height: Math.min(height, Math.round(width * 2.2)) }) : img;
    const buf = await crop.resize({ width: 24 }).webp({ quality: 50 }).toBuffer();
    out[`/screens/${slug}/${file}`] = `data:image/webp;base64,${buf.toString("base64")}`;
  }
}

await writeFile(path.join(root, "lib", "screen-placeholders.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote ${Object.keys(out).length} placeholders.`);
