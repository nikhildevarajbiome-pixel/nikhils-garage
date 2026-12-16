import { siteConfig } from "@/lib/site";
import Image from "next/image";
import type { ReactNode } from "react";
import type { Screenshot } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { blurProps } from "@/lib/blur";

/**
 * Presentation frames for REAL client screenshots. Both frames expose the hooks the
 * scroll animations look for:
 *   [data-mask-a] / [data-mask-b]  two-layer mask reveal
 *   [data-parallax]                image layer for parallax / drift
 */

interface BrowserFrameProps {
  shot?: Screenshot;
  domain: string;
  sizes?: string;
  className?: string;
  /** Start downloading straight away instead of when near the viewport (e.g. sideways galleries). */
  eager?: boolean;
  /** Custom screen content (e.g. a scrolling full-page preview) instead of a single image. */
  children?: ReactNode;
  ratio?: string;
}

export function BrowserFrame({
  shot,
  domain,
  sizes = "(min-width: 1024px) 55vw, 92vw",
  className,
  children,
  ratio = "1440 / 900",
  eager = false,
}: BrowserFrameProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[10px] border border-white/10 bg-[#111] shadow-[0_50px_90px_-30px_rgba(0,0,0,0.6)]",
        className,
      )}
    >
      <div className="flex h-8 items-center gap-3 border-b border-white/10 bg-[#171717] px-3" aria-hidden="true">
        <span className="flex gap-1.5">
          <i className="block size-2 rounded-full bg-white/20" />
          <i className="block size-2 rounded-full bg-white/20" />
          <i className="block size-2 rounded-full bg-white/20" />
        </span>
        <span className="mx-auto max-w-[60%] truncate rounded-full bg-white/[0.06] px-4 py-0.5 text-[11px] text-white/70">
          {domain}
        </span>
        <span className="w-10" />
      </div>
      <div data-screen className="relative overflow-hidden bg-[#0f0f0f]" style={{ aspectRatio: ratio }}>
        <div data-mask-a className="absolute inset-0 overflow-hidden">
          <div data-mask-b className="absolute inset-0 overflow-hidden">
            {children ?? (
              <div data-parallax className="absolute inset-0">
                {shot ? (
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    fill
                    sizes={sizes}
                    quality={90}
                    loading={eager ? "eager" : undefined}
                    {...blurProps(shot.src)}
                    className="object-cover object-top"
                    style={{ objectPosition: "top" }}
                  />
                ) : null}
              </div>
            )}
          </div>
        </div>
        {!children && shot && siteConfig.previewsAreIllustrative ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-3 z-10 whitespace-nowrap text-[9px] uppercase sm:text-[10px] tracking-[0.14em] text-white/60 [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]"
          >
            Illustrative preview
          </span>
        ) : null}
      </div>
    </div>
  );
}

interface PhoneFrameProps {
  shot?: Screenshot;
  sizes?: string;
  className?: string;
  children?: ReactNode;
  eager?: boolean;
}

export function PhoneFrame({ shot, sizes = "(min-width: 1024px) 14vw, 40vw", className, children, eager = false }: PhoneFrameProps) {
  return (
    <div
      className={cn(
        "relative rounded-[2.1rem] border border-white/15 bg-black p-[6px] shadow-[0_40px_70px_-25px_rgba(0,0,0,0.65)]",
        className,
      )}
    >
      <div
        data-screen
        className="relative overflow-hidden rounded-[1.7rem] bg-[#0f0f0f]"
        style={{ aspectRatio: "390 / 844" }}
      >
        <div data-mask-a className="absolute inset-0 overflow-hidden">
          <div data-mask-b className="absolute inset-0 overflow-hidden">
            {children ?? (
              <div data-parallax className="absolute inset-0">
                {shot ? (
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    fill
                    sizes={sizes}
                    quality={90}
                    loading={eager ? "eager" : undefined}
                    {...blurProps(shot.src)}
                    className="object-cover object-top"
                    style={{ objectPosition: "top" }}
                  />
                ) : null}
              </div>
            )}
          </div>
        </div>
        {!children && shot && siteConfig.previewsAreIllustrative ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 z-10 hidden whitespace-nowrap text-[8px] uppercase sm:block tracking-[0.14em] text-white/60 [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]"
          >
            Illustrative preview
          </span>
        ) : null}
      </div>
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-[13px] h-[14px] w-[24%] -translate-x-1/2 rounded-full bg-black"
      />
    </div>
  );
}
