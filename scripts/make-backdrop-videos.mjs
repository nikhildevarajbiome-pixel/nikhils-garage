/**
 * Builds the soft, slowly drifting backdrop clip that sits behind each case-study title
 * (public/videos/<slug>/hero.mp4, hero-mobile.mp4, poster.webp) from the project's own
 * desktop screenshot: heavily blurred, 8 s, slow zoom with a slight sideways drift, no audio.
 *
 *   npm run videos:backdrop                 # only projects that have no clip yet
 *   npm run videos:backdrop -- sadharma     # selected slugs (always rebuilt)
 *
 * Requires ffmpeg on PATH. Run `npm run capture` first so the screenshot exists.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { projects } from "../lib/projects.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const slugs = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const targets = slugs.length
  ? projects.filter((p) => slugs.includes(p.slug))
  : projects.filter((p) => !existsSync(path.join(root, "public", "videos", p.slug, "hero.mp4")));

if (spawnSync("ffmpeg", ["-version"]).status !== 0) {
  console.error("ffmpeg not found on PATH.");
  process.exit(1);
}

const FPS = 25;
const SECONDS = 8;
const FRAMES = FPS * SECONDS;

function ffmpeg(args) {
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || "ffmpeg failed");
}

// Zoom 1.0 -> 1.1 while drifting a little to the right, then blur.
function clip(input, output, width, height, blur, crf) {
  const big = `${width * 2}:${height * 2}`;
  ffmpeg([
    "-loop", "1", "-i", input,
    "-vf",
    [
      `scale=${big}:force_original_aspect_ratio=increase`,
      `crop=${big}:0:0`,
      `zoompan=z='1+0.1*on/${FRAMES}':x='(iw-iw/zoom)*0.75*on/${FRAMES}':y='(ih-ih/zoom)*0.35':d=${FRAMES}:s=${width}x${height}:fps=${FPS}`,
      `gblur=sigma=${blur}`,
      "format=yuv420p",
    ].join(","),
    "-frames:v", String(FRAMES),
    "-an", "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-movflags", "+faststart",
    output,
  ]);
}

for (const project of targets) {
  const shot = path.join(root, "public", "screens", project.slug, "desktop-hero.webp");
  if (!existsSync(shot)) {
    console.warn(`✖ ${project.slug} — no screenshot at ${shot}`);
    continue;
  }
  const dir = path.join(root, "public", "videos", project.slug);
  await mkdir(dir, { recursive: true });
  const png = path.join(os.tmpdir(), `backdrop-${project.slug}.png`);
  await sharp(shot).resize({ width: 1920 }).png().toFile(png);

  clip(png, path.join(dir, "hero.mp4"), 960, 540, 22, 30);
  clip(png, path.join(dir, "hero-mobile.mp4"), 480, 270, 11, 32);
  const frame = path.join(os.tmpdir(), `backdrop-${project.slug}-poster.png`);
  ffmpeg(["-ss", "1", "-i", path.join(dir, "hero.mp4"), "-frames:v", "1", frame]);
  await sharp(frame).webp({ quality: 70 }).toFile(path.join(dir, "poster.webp"));
  await rm(png, { force: true });
  await rm(frame, { force: true });
  console.log(`✔ ${project.slug}`);
}
