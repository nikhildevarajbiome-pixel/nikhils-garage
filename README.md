# Nikhil Devaraj — Portfolio

Premium dark editorial portfolio. Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Lenis.

Fully responsive: tested on every page at 1920, 1440, 1280, 1024, 768, 430, 390, 375 and 320 px wide
(no horizontal scrolling, no console errors). Desktop (≥1024px) gets the pinned scroll experience; phones and
tablets get native touch scrolling, lighter video files and simpler reveals.

## Client work shown

| Project | Live site |
| --- | --- |
| Seema Enterprises | seementerprise.com |
| Beauty Trendz | beautytrendz.in |
| Shri Krishna Vaibhav | krishnavaibhav.food |
| SDM Car Care | sdmcarcare.site |
| KN Construction | knconstruction.site |
| Brindavana | brindavana.food |

Yoga Sattva is still in `lib/projects.ts` but marked `hidden: true`; set it to `false` to show it again.

## Nikhil's Garage (personal site)

The earlier personal site (React + Vite + Three.js) now lives in [`garage/`](garage/). It is unchanged and can be
deployed as its own Vercel project by setting the project's **Root Directory** to `garage`.

## Run locally

```bash
npm install
npm run capture        # one-time: real screenshots of the client sites (needs: npx playwright install chromium)
npm run dev            # http://localhost:3000
```

Production check:

```bash
npm run lint && npm run typecheck
npm run build && npm start
npm run check          # Playwright smoke test against the running build (routes × 9 widths, overflow, images, console, links, menu)
```

Node 22.18+ is required for the helper scripts (they import `lib/projects.ts` directly).

## Screenshots

`public/projects/<slug>/` currently holds **generated illustrative project visuals** (one per project, cropped into hero/feature/full-page views; phone numbers removed) — not real captures of the live sites — the build
environment could not reach the client sites. `npm run capture` replaces them with real 1440×900 desktop and
390×844 (2×) mobile screenshots, full-page captures and three feature shots per site, converted to WebP.
Selected sites only: `npm run capture -- sdm-car-care brindavana`. It never logs in or touches admin pages.

After capturing real screenshots, set `previewsAreIllustrative: false` in `lib/site.ts` to remove the
small "Illustrative preview" label from the device frames.

## Video backdrops

Each project has a cinematic backdrop clip behind its sticky showcase panel (the three featured projects) and
behind its case-study intro (every project). Files live in `public/videos/<slug>/` (`hero.mp4`, `hero-mobile.mp4`, `poster.webp`).

The current clips are slow, blurred pans over each project's own preview image (generated with ffmpeg), sitting
under the project colour tint. They contain no placeholder text. To use real footage instead:

```bash
# Royalty-free, industry-specific (free key from pexels.com/api; queries are in lib/projects.ts → video.query)
PEXELS_API_KEY=xxxx npm run videos:fetch -- --source=pexels

# The clients' own footage, e.g. beautytrendz.in/1.mp4 — only with each client's permission
npm run videos:fetch -- --source=client --i-have-permission beauty-trendz
```

Both need `ffmpeg` on PATH; they transcode to muted H.264 (720p desktop, 480p mobile) and write a poster.
Or drop your own `hero.mp4` / `hero-mobile.mp4` / `poster.webp` into the folder. `npm run videos:placeholders -- --force` regenerates the placeholders.

Behaviour (`components/projects/ProjectVideo.tsx`): muted, looped, `playsInline`; nothing downloads until the clip is near the
viewport; plays only while visible; phones get the lighter file; reduced-motion and Data Saver users get the poster only;
a missing file leaves the original design untouched. The project colour sits over the footage so palettes are unchanged.

## Where things live

| What | Where |
| --- | --- |
| Brand name, contact details, WhatsApp link, canonical URL | `lib/site.ts` (`NEXT_PUBLIC_SITE_URL` sets the domain) |
| All project data (add a 7th here) | `lib/projects.ts` |
| Animation helpers: matchMedia runner, Lenis handle, intro gate | `lib/animation-utils.ts` |
| Loader, page curtain, cursor, magnetic, text reveals | `components/animations/` |
| Sticky stack · horizontal gallery · directory | `components/sections/FeaturedStack.tsx`, `HorizontalGallery.tsx`, `ProjectDirectory.tsx` |
| Case studies | `app/work/[slug]/page.tsx` |
| Video layer | `components/projects/ProjectVideo.tsx`, `scripts/fetch-videos.mjs` |

## Animation architecture

- **One loop.** Lenis runs with `autoRaf: false`; the GSAP ticker calls `lenis.raf()` and Lenis feeds `ScrollTrigger.update`.
- **One cleanup path.** Every component builds its animations inside `runMedia()` (`gsap.matchMedia`), so tweens,
  pins and listeners are reverted on unmount and whenever the viewport crosses a breakpoint. Desktop (≥1024px) gets the
  full pinned experience; below that, native touch scrolling with light reveals; reduced motion gets none.
- **Transforms and opacity only** (plus two-layer masks instead of `clip-path`).
- **Loader** plays once per browser session (an inline script sets `html[data-loader]` before first paint); route changes use the curved curtain.

## Content notes — please review before publishing

- Case-study copy is drafted only from the brief and the public pages; edit freely in `lib/projects.ts`.
- `technologies` is empty for every project (nothing was verified), so the Technology block is hidden on case studies.
- `unverifiedFeatures` lists brief items the live-site check did not find (Krishna Vaibhav: hero video, catering; SDM Car Care: before-and-after). They are not displayed.
- Project colours are presentation colours; three were read from the sites' `theme-color` meta (Krishna Vaibhav, SDM Car Care, KN Construction).
- Domains are used exactly as supplied (`seementerprise.com`, `beautytrendz.in`).
- No testimonials, statistics, dates or experience claims are used anywhere.
