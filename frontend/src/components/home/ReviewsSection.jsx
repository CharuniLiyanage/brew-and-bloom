
import { useState } from "react";
import {
  Star,
  Quote,
  ChevronLeft,
  ChevronRight,
  Heart,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

const reviews = [
  {
    id: 1,
    name: "Sample Guest 01",
    initials: "SG",
    rating: 5,
    type: "Coffee Experience",
    comment:
      "The caramel latte was absolutely wonderful. Such a warm and relaxing atmosphere. A perfect place to start the morning!",
    color: "bg-coffee",
  },
  {
    id: 2,
    name: "Sample Guest 02",
    initials: "SG",
    rating: 5,
    type: "Smart Dining",
    comment:
      "Loved the smart table ordering experience. Everything was so simple and convenient. A refreshing way to enjoy coffee!",
    color: "bg-espresso",
  },
  {
    id: 3,
    name: "Sample Guest 03",
    initials: "SG",
    rating: 5,
    type: "Café Experience",
    comment:
      "A beautiful place to enjoy coffee and spend time with friends. The cozy atmosphere makes every visit special.",
    color: "bg-coffee-light",
  },
  {
    id: 4,
    name: "Sample Guest 04",
    initials: "SG",
    rating: 5,
    type: "Custom Coffee",
    comment:
      "Being able to customize my own coffee made the experience extra special. Every sip was exactly how I wanted it.",
    color: "bg-coffee-dark",
  },
  {
    id: 5,
    name: "Sample Guest 05",
    initials: "SG",
    rating: 4,
    type: "Bakery Experience",
    comment:
      "The freshly baked pastries and coffee were a lovely combination. A wonderful spot for an afternoon break.",
    color: "bg-coffee",
  },
  {
    id: 6,
    name: "Sample Guest 06",
    initials: "SG",
    rating: 5,
    type: "Service Experience",
    comment:
      "A welcoming atmosphere, delicious coffee and a thoughtful dining experience. Looking forward to another visit!",
    color: "bg-espresso",
  },
];

function ReviewCard({ review }) {
  return (
    <article className="relative flex h-full flex-col rounded-3xl border border-border/70 bg-soft-white p-6 shadow-soft transition-shadow duration-300 hover:shadow-card sm:p-8">

      {/* Quote icon */}

      <Quote
        size={38}
        strokeWidth={1.4}
        className="mb-5 text-caramel"
      />

      {/* Star rating */}

      <div
        className="mb-5 flex items-center gap-1"
        aria-label={`${review.rating} out of 5 stars`}
      >
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            size={17}
            aria-hidden="true"
            className={
              index < review.rating
                ? "fill-caramel text-caramel"
                : "fill-transparent text-border"
            }
          />
        ))}
      </div>

      {/* Review comment */}

      <p className="flex-1 text-sm italic leading-[1.9] text-muted">
        “{review.comment}”
      </p>

      {/* Customer information */}

      <div className="mt-7 flex items-center gap-3 border-t border-border/70 pt-5">

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-soft-white ${review.color}`}
        >
          {review.initials}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-espresso">
            {review.name}
          </h3>

          <p className="mt-1 text-xs text-muted">
            {review.type}
          </p>
        </div>

      </div>

    </article>
  );
}

export default function ReviewsSection() {
  const reduceMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);

  const nextReview = () => {
    setActiveIndex(
      (previous) => (previous + 1) % reviews.length
    );
  };

  const previousReview = () => {
    setActiveIndex(
      (previous) =>
        (previous - 1 + reviews.length) % reviews.length
    );
  };

  const visibleReviews = Array.from(
    { length: 3 },
    (_, index) =>
      reviews[(activeIndex + index) % reviews.length]
  );

  return (
    <section
      id="customer-reviews"
      className="relative overflow-hidden bg-cream section-spacing"
    >
      <div className="section-container">

        {/* Section heading */}

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 25 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
          }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >

          <div className="mb-4 flex items-center justify-center gap-3">

            <span className="h-px w-8 bg-caramel" />

            <Heart
              size={18}
              className="shrink-0 text-coffee"
            />

            <span className="section-eyebrow">
              A Little Love from Our Guests
            </span>

            <span className="h-px w-8 bg-caramel" />

          </div>

          <h2 className="section-title">
            Happy Sips,{" "}
            <span className="text-coffee">
              Happy Hearts.
            </span>
          </h2>

          <p className="section-description mt-4">
            Every visit has a story. Discover the
            experiences that make every cup special.
          </p>

          <p className="mt-4 text-xs text-muted">
            Sample reviews — demonstration only
          </p>

        </motion.div>

        {/* Review carousel */}

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer review examples"
        >

          <div className="overflow-hidden px-1 pb-5">

            <AnimatePresence mode="wait" initial={false}>

              <motion.div
                key={activeIndex}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, x: 20 }
                }
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                exit={{
                  opacity: reduceMotion ? 1 : 0,
                  x: reduceMotion ? 0 : -20,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.25,
                }}
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              >

                {visibleReviews.map((review, index) => (
                  <div
                    key={review.id}
                    className={
                      index === 0
                        ? "block"
                        : index === 1
                        ? "hidden md:block"
                        : "hidden lg:block"
                    }
                  >
                    <ReviewCard review={review} />
                  </div>
                ))}

              </motion.div>

            </AnimatePresence>

          </div>

          {/* Carousel navigation */}

          <div className="mt-7 flex items-center justify-center gap-5">

            <button
              type="button"
              onClick={previousReview}
              aria-label="Previous review"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-coffee/30 bg-soft-white text-coffee transition-all duration-300 hover:border-coffee hover:bg-coffee hover:text-soft-white"
            >
              <ChevronLeft size={21} />
            </button>

            {/* Pagination dots */}

            <div className="flex items-center gap-2">

              {reviews.map((review, index) => (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show review ${index + 1}`}
                  aria-current={
                    activeIndex === index ? "true" : undefined
                  }
                  className="flex h-8 min-w-4 items-center justify-center"
                >
                  <span
                    className={`h-2 rounded-full transition-all duration-300 ${
                      activeIndex === index
                        ? "w-6 bg-coffee"
                        : "w-2 bg-coffee/25 hover:bg-coffee/50"
                    }`}
                  />
                </button>
              ))}

            </div>

            <button
              type="button"
              onClick={nextReview}
              aria-label="Next review"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-coffee/30 bg-soft-white text-coffee transition-all duration-300 hover:border-coffee hover:bg-coffee hover:text-soft-white"
            >
              <ChevronRight size={21} />
            </button>

          </div>

          <p className="sr-only" aria-live="polite">
            Starting at review {activeIndex + 1} of {reviews.length}
          </p>

        </div>

        {/* Bottom message */}

        <div className="mt-9 flex items-center justify-center gap-2 text-xs text-muted">

          <Heart
            size={15}
            className="text-caramel"
          />

          Every sip, a little happiness.

        </div>

      </div>
    </section>
  );
}
