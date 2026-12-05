/**
 * Generates clearly labelled TEMPORARY placeholder clips (soft looping colour motion in each
 * project's palette) so the video layers can be seen and tuned before real footage exists.
 * They are NOT industry footage. Replace them with `npm run videos:fetch` or your own files.
 *
 * Needs ffmpeg on PATH. Usage: npm run videos:placeholders [-- --force]
 */
import { spawnSync } from "node:child_process";
import { mkdir, access, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { projects } from "../lib/projects.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const force = process.argv.includes("--force");
const exists = (p) => access(p).then(() => true, () => false);

if (spawnSync("ffmpeg", ["-version"]).status !== 0) {
  console.error("ffmpeg not found on PATH. Install it (e.g. `brew install ffmpeg`) and retry.");
  process.exit(1);
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function run(args) {
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || "ffmpeg failed");
}

let made = 0;
for (const project of projects) {
  const dir = path.join(root, "public", "videos", project.slug);
  await mkdir(dir, { recursive: true });
  const out = path.join(dir, "hero.mp4");
  if (!force && (await exists(out))) continue;

  const [r0, g0, b0] = rgb(project.colors.background);
  const [r1, g1, b1] = rgb(project.colors.accent);
  // Two sine bands whose periods divide 4s, so the loop is seamless. Mixed from background colour to accent.
  // Range is exactly 0..1 (0.5 +/- 0.3 +/- 0.2), so no clamping is needed.
  const l = "(0.5+0.3*sin(2*PI*(X/W*0.8+Y/H*0.3-T/4))+0.2*sin(2*PI*(X/W*0.4-Y/H*0.7+T/2)))";
  const geq = `geq=r='${r0}+(${r1}-${r0})*${l}*0.85':g='${g0}+(${g1}-${g0})*${l}*0.85':b='${b0}+(${b1}-${b0})*${l}*0.85'`;

  const label = path.join(os.tmpdir(), `label-${project.slug}.png`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540"><text x="480" y="500" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="20" letter-spacing="5" fill="${project.colors.foreground}" fill-opacity=".8">PLACEHOLDER CLIP · ${esc(project.industry.toUpperCase())}</text></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(label);

  const base = ["-f", "lavfi", "-i", "color=c=black:s=480x270:r=24:d=4", "-i", label];
  const filter = (w, h) => `[0:v]${geq},scale=${w}:${h}:flags=bicubic[v];[1:v]scale=${w}:${h}[l];[v][l]overlay,format=yuv420p`;
  const enc = ["-an", "-c:v", "libx264", "-crf", "30", "-preset", "slow", "-movflags", "+faststart"];

  run([...base, "-filter_complex", filter(960, 540), ...enc, out]);
  run([...base, "-filter_complex", filter(480, 270), ...enc, "-crf", "32", path.join(dir, "hero-mobile.mp4")]);

  const frame = path.join(os.tmpdir(), `frame-${project.slug}.png`);
  run(["-i", out, "-frames:v", "1", frame]);
  await sharp(frame).webp({ quality: 70 }).toFile(path.join(dir, "poster.webp"));
  await rm(label, { force: true });
  await rm(frame, { force: true });
  made++;
  console.log(`✔ ${project.slug}`);
}
console.log(`Placeholder clips written: ${made}`);
