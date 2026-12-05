/**
 * Replaces the placeholder clips in public/videos/<slug>/ with real footage.
 *
 *   PEXELS_API_KEY=xxxx npm run videos:fetch -- --source=pexels [slug ...]
 *   npm run videos:fetch -- --source=client --i-have-permission [slug ...]
 *
 * --source=pexels   Searches Pexels (free key: https://www.pexels.com/api/) with each project's
 *                   `video.query` from lib/projects.ts and takes the first landscape clip of 8-40 s.
 *                   Pexels licence: free for commercial use, no attribution required (credit is saved anyway).
 *                   Review every clip yourself before publishing.
 * --source=client   Opens each client's public home page and downloads the video file(s) it plays
 *                   (e.g. beautytrendz.in/1.mp4). Only run this for sites you built AND have the client's
 *                   permission to reuse media from — hence the required --i-have-permission flag.
 *
 * Every clip is transcoded with ffmpeg: no audio, H.264, faststart, 720p desktop (<=12 s) and
 * 480p mobile (<=8 s) variants, plus a poster. Requires ffmpeg on PATH and `npx playwright install chromium`
 * for --source=client.
 */
import { spawnSync } from "node:child_process";
import { mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { projects } from "../lib/projects.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const source = (args.find((a) => a.startsWith("--source=")) ?? "").split("=")[1];
const slugs = args.filter((a) => !a.startsWith("--"));
const targets = slugs.length ? projects.filter((p) => slugs.includes(p.slug)) : projects;

if (!["pexels", "client"].includes(source)) {
  console.error("Choose a source: --source=pexels or --source=client (see the header of this file).");
  process.exit(1);
}
if (source === "client" && !args.includes("--i-have-permission")) {
  console.error("Refusing to download client media without --i-have-permission. Confirm the client has agreed first.");
  process.exit(1);
}
if (spawnSync("ffmpeg", ["-version"]).status !== 0) {
  console.error("ffmpeg not found on PATH. Install it (e.g. `brew install ffmpeg`) and retry.");
  process.exit(1);
}

function ffmpeg(input, output, extra) {
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", input, ...extra, output], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || "ffmpeg failed");
}

async function transcode(input, dir) {
  const common = ["-an", "-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
  ffmpeg(input, path.join(dir, "hero.mp4"), ["-t", "12", "-vf", "scale='min(1280,iw)':-2", "-crf", "28", ...common]);
  ffmpeg(input, path.join(dir, "hero-mobile.mp4"), ["-t", "8", "-vf", "scale='min(854,iw)':-2", "-crf", "31", ...common]);
  const frame = path.join(os.tmpdir(), `poster-${Date.now()}.png`);
  ffmpeg(input, frame, ["-ss", "1", "-frames:v", "1"]);
  await sharp(frame).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 70 }).toFile(path.join(dir, "poster.webp"));
  await rm(frame, { force: true });
}

async function download(url, to) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status} for ${url}`);
  await writeFile(to, Buffer.from(await res.arrayBuffer()));
}

async function fromPexels(project) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) throw new Error("Set PEXELS_API_KEY (free at pexels.com/api).");
  const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(project.video.query)}&orientation=landscape&size=medium&per_page=15`;
  const res = await fetch(url, { headers: { Authorization: key } });
  if (!res.ok) throw new Error(`Pexels API ${res.status}`);
  const { videos = [] } = await res.json();
  const pick = videos.find((v) => v.duration >= 8 && v.duration <= 40) ?? videos[0];
  if (!pick) throw new Error(`No Pexels results for "${project.video.query}"`);
  const files = pick.video_files.filter((f) => f.file_type === "video/mp4").sort((a, b) => a.width - b.width);
  const file = files.find((f) => f.width >= 1280) ?? files[files.length - 1];
  const tmp = path.join(os.tmpdir(), `pexels-${pick.id}.mp4`);
  await download(file.link, tmp);
  return { file: tmp, credit: { provider: "Pexels", page: pick.url, videographer: pick.user?.name, videographerPage: pick.user?.url } };
}

let browser;
async function fromClient(project) {
  if (!browser) {
    const { chromium } = await import("playwright");
    browser = await chromium.launch();
  }
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const found = new Set();
  page.on("response", (r) => {
    if ((r.headers()["content-type"] ?? "").startsWith("video/") || /\.mp4(\?|$)/.test(r.url())) found.add(r.url().split("#")[0]);
  });
  await page.goto(project.url, { waitUntil: "networkidle", timeout: 45_000 }).catch(() => {});
  const inDom = await page.evaluate(() =>
    [...document.querySelectorAll("video")].flatMap((v) => [v.currentSrc, v.src, ...[...v.querySelectorAll("source")].map((s) => s.src)]).filter(Boolean),
  );
  inDom.forEach((u) => found.add(u));
  await context.close();
  const url = [...found].find((u) => /\.mp4/.test(u)) ?? [...found][0];
  if (!url) throw new Error("No <video> source found on the home page.");
  const tmp = path.join(os.tmpdir(), `client-${project.slug}.mp4`);
  await download(url, tmp);
  return { file: tmp, credit: { provider: "client website", url } };
}

let failed = 0;
for (const project of targets) {
  try {
    const dir = path.join(root, "public", "videos", project.slug);
    await mkdir(dir, { recursive: true });
    const { file, credit } = source === "pexels" ? await fromPexels(project) : await fromClient(project);
    await transcode(file, dir);
    await writeFile(path.join(dir, "credit.json"), JSON.stringify({ ...credit, fetched: new Date().toISOString() }, null, 2));
    await rm(file, { force: true });
    console.log(`✔ ${project.slug}`);
  } catch (error) {
    failed++;
    console.warn(`✖ ${project.slug} — ${String(error.message ?? error).split("\n")[0]} (existing clip kept)`);
  }
}
await browser?.close();
if (failed) process.exitCode = 1;
