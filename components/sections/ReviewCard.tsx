"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Star } from "lucide-react";
import type { Review } from "@/lib/reviews";
import { cn } from "@/lib/utils";

/** First letters of the first two words, for the profile circle. */
const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

/** One review. Text past six lines is cut, with a small "View more" that opens it in place. */
export default function ReviewCard({ review, color }: { review: Review; color: string }) {
  const id = useId();
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [isLong, setIsLong] = useState(false);

  // Only offer "View more" when the text really is cut at this card width.
  useEffect(() => {
    const el = quoteRef.current;
    if (!el || open) return;
    const observer = new ResizeObserver(() => setIsLong(el.scrollHeight > el.clientHeight + 1));
    observer.observe(el);
    return () => observer.disconnect();
  }, [open]);

  const toggle = () => {
    setOpen(!open);
    // The page height changes, so scroll animations further down need new positions.
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <figure className="flex h-full flex-col rounded-xl bg-ink-2 p-5 lg:p-7">
      <figcaption className="flex min-h-12 items-center gap-3.5">
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-full font-medium text-white"
          style={{ backgroundColor: color }}
        >
          {initials(review.name)}
        </span>
        <span className="min-w-0">
          <span className="block font-medium leading-snug">{review.name}</span>
          {review.detail ? <span className="block text-sm leading-snug text-mute">{review.detail}</span> : null}
        </span>
      </figcaption>

      <blockquote className="mt-5">
        <p
          ref={quoteRef}
          id={id}
          className={cn("leading-relaxed", open ? "whitespace-pre-line" : "line-clamp-6")}
        >
          “{review.quote}”
        </p>
      </blockquote>

      <div className="mt-auto flex min-h-11 items-center justify-between gap-4 pt-3">
        {review.rating ? (
          <span role="img" aria-label={`${review.rating} out of 5 stars`} className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={17}
                aria-hidden="true"
                className={cn("fill-current", n <= (review.rating ?? 0) ? "text-[#f5b82e]" : "text-white/20")}
              />
            ))}
          </span>
        ) : null}
        {isLong ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            aria-label={`${open ? "View less" : "View more"} of the review by ${review.name}`}
            onClick={toggle}
            className="-my-1 ml-auto min-h-11 cursor-pointer text-sm text-mute underline underline-offset-4 transition-colors hover:text-paper"
          >
            {open ? "View less" : "View more"}
          </button>
        ) : null}
      </div>
    </figure>
  );
}
