/**
 * Captures REAL screenshots of the seven client websites (public home pages only) and
 * converts them to optimised WebP in public/screens/<slug>/.
 *
 *   npm run capture                 # all projects
 *   npm run capture -- krishna-vaibhav sdm-car-care   # selected slugs
 *
 * Requirements: `npx playwright install chromium` once. Node >= 22.18.
 * It never logs in, never visits admin routes, and never modifies a site.
 * A site that cannot be reached is reported and its existing (placeholder) files are left untouched.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { projects } from "../lib/projects.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const targets = only.length ? projects.filter((p) => only.includes(p.slug)) : projects.filter((p) => !p.featuredOnly);

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const MAX_DESKTOP_HEIGHT = 7200; // px (CSS)
const MAX_MOBILE_HEIGHT = 6000; // px (CSS) — captured at 2x

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// Sites whose hero is a video: pause it on a sharp, representative frame (seconds) before capturing,
// instead of catching whatever (often motion-blurred) frame is playing.
const VIDEO_FRAME = {
  "krishna-vaibhav": 3,
};

// Sites whose top-of-page hero is not representative: take the hero shots at this section instead.
const HERO_SECTION = {
  "beauty-trendz": "#stylists",
  // Hero is a moving press video (always soft); the services grid is crisp and colourful.
  "printline-systems": "section.svc-ov",
};

// Sites with a one-off intro/loader: mark it as already seen so the capture shows the page itself.
const SESSION_STORAGE = {
  sadharma: { "sd-intro": "1" },
};
const LOCAL_STORAGE = {
  "printline-systems": { "printline-intro-seen": "1" },
};

async function scrollToSection(page, selector) {
  if (!selector) return;
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const header = document.querySelector("header");
    const offset = header && getComputedStyle(header).position !== "static" ? header.offsetHeight : 0;
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
  }, selector);
  await delay(1200);
}

async function freezeVideo(page, seconds) {
  if (seconds === undefined) return;
  await page.evaluate(async (t) => {
    const videos = [...document.querySelectorAll("video")];
    await Promise.all(
      videos.map(
        (v) =>
          new Promise((resolve) => {
            v.pause();
            if (Math.abs(v.currentTime - t) < 0.01) return resolve();
            v.addEventListener("seeked", () => resolve(), { once: true });
            v.currentTime = t;
            setTimeout(resolve, 4000);
          }),
      ),
    );
  }, seconds);
  await delay(600);
}

// Close obvious, non-essential overlays (cookie banners, sign-in / newsletter pop-ups).
// Only ever presses Escape or a close/dismiss control; never fills or submits a form.
async function dismissOverlays(page) {
  const dismiss = /^(accept|accept all|agree|i agree|got it|ok|okay|close|dismiss|no thanks|×|✕)$/i;
  await page.keyboard.press("Escape").catch(() => {});
  for (const button of await page.locator("button, [role=button]").all()) {
    if (!(await button.isVisible().catch(() => false))) continue;
    const text = ((await button.innerText().catch(() => "")) || "").trim();
    const label = ((await button.getAttribute("aria-label").catch(() => "")) || "").trim();
    if (dismiss.test(text) || /^(close|dismiss)\b/i.test(label)) {
      await button.click({ timeout: 1000 }).catch(() => {});
    }
  }
  await delay(400);
}

async function prepare(page) {
  await page.goto(page.__url, { waitUntil: "networkidle", timeout: 45_000 }).catch(async () => {
    await page.goto(page.__url, { waitUntil: "load", timeout: 45_000 });
  });
  await page.evaluate(() => document.fonts?.ready);

  await dismissOverlays(page);

  // Scroll through once so lazy images and scroll-triggered reveals have rendered.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await delay(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await delay(900);
}

const toWebp = (buffer, width) =>
  sharp(buffer).resize({ width, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toBuffer();

async function capture(browser, project, kind) {
  const isMobile = kind === "mobile";
  const viewport = isMobile ? MOBILE : DESKTOP;
  const context = await browser.newContext({
    viewport,
    // Desktop is rendered at 2x too: the hero is kept at 2880px wide (crisp on scaled screens),
    // full-page and feature shots are downsized to 1440px to keep file sizes in check.
    deviceScaleFactor: 2,
    isMobile,
    hasTouch: isMobile,
    reducedMotion: "no-preference",
  });
  const storage = SESSION_STORAGE[project.slug];
  if (storage) {
    await context.addInitScript((entries) => {
      for (const [key, value] of Object.entries(entries)) sessionStorage.setItem(key, value);
    }, storage);
  }
  const local = LOCAL_STORAGE[project.slug];
  if (local) {
    await context.addInitScript((entries) => {
      for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
    }, local);
  }
  const page = await context.newPage();
  page.__url = project.url;
  const outDir = path.join(root, "public", "screens", project.slug);
  await mkdir(outDir, { recursive: true });
  const outWidth = viewport.width * 2;
  const results = {};

  try {
    await prepare(page);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const cap = isMobile ? MAX_MOBILE_HEIGHT : MAX_DESKTOP_HEIGHT;

    const save = async (name, buffer) => {
      const width = isMobile || name === `${kind}-hero` ? outWidth : viewport.width;
      const webp = await toWebp(buffer, width);
      await writeFile(path.join(outDir, `${name}.webp`), webp);
      const meta = await sharp(webp).metadata();
      results[name] = `${meta.width}x${meta.height} (${Math.round(webp.length / 1024)} KB)`;
    };

    await dismissOverlays(page);
    await freezeVideo(page, VIDEO_FRAME[project.slug]);
    await scrollToSection(page, HERO_SECTION[project.slug]);
    await save(`${kind}-hero`, await page.screenshot({ type: "png" }));
    await page.evaluate(() => window.scrollTo(0, 0));
    await delay(600);
    await save(
      `${kind}-full`,
      await page.screenshot({
        type: "png",
        fullPage: true,
        clip: { x: 0, y: 0, width: viewport.width, height: Math.min(height, cap) },
      }),
    );

    // Feature shots: three viewport-sized captures down the page (desktop only).
    if (!isMobile) {
      const span = Math.max(0, height - viewport.height);
      const count = project.screens.features.length;
      for (let i = 0; i < count; i++) {
        const y = Math.round((span * (i + 1)) / (count + 1));
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await delay(900);
        await dismissOverlays(page);
        await freezeVideo(page, VIDEO_FRAME[project.slug]);
        await save(`feature-${i + 1}`, await page.screenshot({ type: "png" }));
      }
    }
  } finally {
    await context.close();
  }
  return results;
}

// CHROMIUM_PATH lets the script use an already-installed Chromium instead of `playwright install`.
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
const report = [];

for (const project of targets) {
  const entry = { slug: project.slug, url: project.url, ok: false, files: {}, error: null };
  try {
    Object.assign(entry.files, await capture(browser, project, "desktop"));
    Object.assign(entry.files, await capture(browser, project, "mobile"));
    entry.ok = true;
    console.log(`✔ ${project.slug}`);
  } catch (error) {
    entry.error = String(error?.message ?? error);
    console.warn(`✖ ${project.slug} — ${entry.error.split("\n")[0]} (existing files kept)`);
  }
  report.push(entry);
}

await browser.close();
await writeFile(path.join(root, "scripts", "capture-report.json"), JSON.stringify(report, null, 2));
const failed = report.filter((r) => !r.ok);
console.log(`\nCaptured ${report.length - failed.length}/${report.length}. Report: scripts/capture-report.json`);
if (failed.length) process.exitCode = 1;
