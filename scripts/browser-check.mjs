/**
 * Playwright smoke test for a RUNNING build.
 *
 *   npm run build && npm start        # terminal 1
 *   npm run check                     # terminal 2   (BASE_URL=http://localhost:3000 by default)
 *
 * Checks every route at the requested widths for: HTTP status, console errors, failed requests,
 * broken images, horizontal overflow; verifies the seven live-site links and the mobile menu.
 * Results are printed and written to scripts/browser-check-report.json.
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { projects } from "../lib/projects.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const widths = [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320];
const routes = ["/", ...projects.filter((p) => !p.featuredOnly).map((p) => `/work/${p.slug}`)];

const issues = [];
const note = (route, width, message) => issues.push({ route, width, message });

const browser = await chromium.launch();

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: width >= 1024 ? 900 : 844 },
    hasTouch: width < 1024,
    isMobile: width < 768,
  });
  // Skip the one-time loader so tests start at the page itself.
  await context.addInitScript(() => sessionStorage.setItem("nd-loader", "1"));

  for (const route of routes) {
    const page = await context.newPage();
    page.on("console", (m) => m.type() === "error" && note(route, width, `console: ${m.text()}`));
    page.on("pageerror", (e) => note(route, width, `pageerror: ${e.message}`));
    page.on("requestfailed", (r) => note(route, width, `request failed: ${r.url()}`));

    const response = await page.goto(base + route, { waitUntil: "networkidle" }).catch((e) => {
      note(route, width, `navigation: ${e.message}`);
      return null;
    });
    if (!response) {
      await page.close();
      continue;
    }
    if (response.status() !== 200) note(route, width, `HTTP ${response.status()}`);

    // Scroll through to trigger lazy images and ScrollTriggers.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 700) {
      await page.mouse.wheel(0, 700);
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(400);

    const result = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
    }));
    if (result.overflow > 1) note(route, width, `horizontal overflow: ${result.overflow}px`);
    result.broken.forEach((src) => note(route, width, `broken image: ${src}`));
    await page.close();
  }
  await context.close();
}

// Live-site links and contact links on the home page.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => sessionStorage.setItem("nd-loader", "1"));
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
  for (const p of projects) if (!hrefs.includes(p.url)) note("/", 1440, `missing live link ${p.url}`);
  for (const needle of ["mailto:nikhildmdevraj@gmail.com", "tel:+917760710682", "https://wa.me/917760710682", "https://www.instagram.com/nikhil_devaraj__/"]) {
    if (!hrefs.some((h) => h?.startsWith(needle))) note("/", 1440, `missing contact link ${needle}`);
  }
  await context.close();
}

// Mobile menu open / Escape close.
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await context.addInitScript(() => sessionStorage.setItem("nd-loader", "1"));
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  const burger = page.getByRole("button", { name: /open menu/i });
  await burger.click();
  await page.waitForTimeout(1200);
  if (!(await page.getByRole("dialog", { name: /site menu/i }).isVisible())) note("/", 390, "menu did not open");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1000);
  if (await page.getByRole("dialog", { name: /site menu/i }).isVisible()) note("/", 390, "menu did not close on Escape");
  await context.close();
}

await browser.close();
await writeFile(path.join(root, "scripts", "browser-check-report.json"), JSON.stringify(issues, null, 2));
if (issues.length === 0) {
  console.log(`✔ ${routes.length} routes × ${widths.length} widths — no issues`);
} else {
  console.log(`✖ ${issues.length} issue(s):`);
  for (const i of issues.slice(0, 80)) console.log(`  ${i.route} @${i.width}px — ${i.message}`);
  process.exitCode = 1;
}
