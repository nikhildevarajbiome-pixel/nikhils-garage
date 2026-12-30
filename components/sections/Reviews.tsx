import { Star } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import SplitText from "@/components/animations/SplitText";
import { REVIEWS } from "@/lib/reviews";
import { cn } from "@/lib/utils";

/**
 * Client review cards. Reviews vary a lot in length, so the cards stack in balanced columns.
 * Phones get one sideways-swiping row instead, to keep the page short.
 */
export default function Reviews() {
  if (REVIEWS.length === 0) return null;

  return (
    <section id="reviews" aria-label="Client reviews" className="relative bg-ink px-gutter py-[7vh] lg:py-[9vh]">
      <SplitText as="h2" text="Client reviews" className="display-m mb-8 lg:mb-12" />

      <Reveal as="ul" stagger className="no-scrollbar gap-4 max-md:-mx-gutter max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-gutter max-md:gap-3 max-md:overflow-x-auto max-md:px-gutter max-md:overscroll-x-contain md:columns-2 lg:gap-6 xl:columns-3">
        {REVIEWS.map((review) => (
          <li key={review.name} className="max-md:w-[86%] max-md:shrink-0 max-md:snap-start md:break-inside-avoid md:pb-4 lg:pb-6">
            <figure className="rounded-xl bg-ink-2 p-6 max-md:flex max-md:h-full max-md:flex-col max-md:p-5 lg:p-8">
              {review.rating ? (
                <div role="img" aria-label={`${review.rating} out of 5 stars`} className="mb-5 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={18}
                      aria-hidden="true"
                      className={cn("fill-current", n <= (review.rating ?? 0) ? "text-[#f5b82e]" : "text-white/20")}
                    />
                  ))}
                </div>
              ) : null}
              <blockquote className="whitespace-pre-line text-pretty leading-relaxed max-md:text-[0.9375rem] max-md:leading-[1.5] lg:text-lg lg:leading-relaxed">
                <p>“{review.quote}”</p>
              </blockquote>
              <figcaption className="pt-6 max-md:mt-auto">
                <p className="font-medium">{review.name}</p>
                {review.detail ? <p className="mt-0.5 text-mute">{review.detail}</p> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
