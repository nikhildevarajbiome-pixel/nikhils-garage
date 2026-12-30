import Reveal from "@/components/animations/Reveal";
import SplitText from "@/components/animations/SplitText";
import ReviewCard from "@/components/sections/ReviewCard";
import { REVIEWS } from "@/lib/reviews";

/** Profile circle colours, used in turn. All carry white text. */
const COLORS = ["#455ce9", "#a8442a", "#2f7a4f", "#7a4bb0", "#996515"];

/**
 * Client reviews. Phones and tablets get one sideways-swiping row, to keep the page short.
 * Desktop shows three across, then two wider ones, so five reviews fill both rows.
 */
export default function Reviews() {
  if (REVIEWS.length === 0) return null;

  return (
    <section id="reviews" aria-label="Client reviews" className="relative bg-ink px-gutter py-[7vh] lg:py-[9vh]">
      <SplitText as="h2" text="Client reviews" className="display-m mb-8 lg:mb-12" />

      <Reveal
        as="ul"
        stagger
        className="no-scrollbar -mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto overscroll-x-contain px-gutter lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-6 lg:overflow-visible lg:px-0"
      >
        {REVIEWS.map((review, i) => (
          <li
            key={review.name}
            className="w-[86%] shrink-0 snap-start sm:w-[46%] lg:col-span-2 lg:w-auto lg:nth-[n+4]:col-span-3"
          >
            <ReviewCard review={review} color={COLORS[i % COLORS.length]} />
          </li>
        ))}
      </Reveal>
    </section>
  );
}
