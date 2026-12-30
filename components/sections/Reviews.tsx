import { Star } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import SplitText from "@/components/animations/SplitText";
import { REVIEWS } from "@/lib/reviews";
import { cn } from "@/lib/utils";

/** Client review cards. Reviews vary a lot in length, so the cards stack in balanced columns. */
export default function Reviews() {
  if (REVIEWS.length === 0) return null;

  return (
    <section id="reviews" aria-label="Client reviews" className="relative bg-ink px-gutter py-[7vh] lg:py-[9vh]">
      <SplitText as="h2" text="Client reviews" className="display-m mb-8 lg:mb-12" />

      <Reveal as="ul" stagger className="gap-4 md:columns-2 lg:gap-6 xl:columns-3">
        {REVIEWS.map((review) => (
          <li key={review.name} className="break-inside-avoid pb-4 lg:pb-6">
            <figure className="rounded-xl bg-ink-2 p-6 lg:p-8">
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
              <blockquote className="whitespace-pre-line text-pretty leading-relaxed lg:text-lg lg:leading-relaxed">
                <p>“{review.quote}”</p>
              </blockquote>
              <figcaption className="pt-6">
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
