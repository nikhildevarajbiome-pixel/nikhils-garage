import { Star } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import SplitText from "@/components/animations/SplitText";
import { getReviews } from "@/lib/reviews";
import { cn } from "@/lib/utils";

/** Client review cards. Renders nothing until there are reviews. */
export default function Reviews() {
  const reviews = getReviews();
  if (reviews.length === 0) return null;

  return (
    <section id="reviews" aria-label="Client reviews" className="relative bg-ink px-gutter py-[7vh] lg:py-[9vh]">
      <SplitText as="h2" text="Client reviews" className="display-m mb-8 lg:mb-12" />

      <Reveal as="ul" stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {reviews.map((review) => (
          <li key={`${review.name}-${review.quote}`}>
            <figure className="flex h-full flex-col rounded-xl bg-ink-2 p-6 lg:p-8">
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
              <blockquote className="text-pretty text-lg leading-relaxed">
                <p>“{review.quote}”</p>
              </blockquote>
              <figcaption className="mt-auto pt-7">
                <p className="font-medium">{review.name}</p>
                <p className="mt-0.5 text-mute">{review.business}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
