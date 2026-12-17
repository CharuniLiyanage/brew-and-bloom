import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Star,
  Quote,
  ChevronLeft,
  ChevronRight,
  Heart,
  Coffee,
  HeartHandshake,
  ShieldCheck,
  Loader2,
  AlertCircle,
  RefreshCw,
  MessageSquare,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import publicReviewService from "../../services/publicReviewService";

const PAGE_SIZE = 6;

function validRating(value) {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 5
  );
}

function validateSummary(data) {
  if (
    !data ||
    !Number.isInteger(data.totalReviews) ||
    data.totalReviews < 0 ||
    !validRating(data.overallRating) ||
    !validRating(data.averageFoodRating) ||
    !validRating(data.averageServiceRating)
  ) {
    throw new Error("Invalid rating summary.");
  }

  return data;
}

function validateReviews(data, page) {
  if (
    !data ||
    !Array.isArray(data.reviews) ||
    data.page !== page ||
    typeof data.hasNext !== "boolean"
  ) {
    throw new Error("Invalid customer review data.");
  }

  if (
    data.reviews.some(
      (review) =>
        !review.id ||
        review.verifiedVisit !== true ||
        !validRating(review.overallRating) ||
        typeof review.comment !== "string" ||
        !review.comment.trim()
    )
  ) {
    throw new Error("Invalid published review.");
  }

  return data;
}

function RatingStars({ rating, size = 18 }) {
  const value = Math.max(
    0,
    Math.min(5, Number(rating) || 0)
  );

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${value} out of 5 stars`}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const percentage =
          Math.max(
            0,
            Math.min(1, value - index)
          ) * 100;

        return (
          <span
            key={index}
            className="relative inline-flex shrink-0"
            aria-hidden="true"
          >
            <Star
              size={size}
              className="text-border"
            />

            <span
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{
                width: `${percentage}%`,
              }}
            >
              <Star
                size={size}
                className="max-w-none fill-caramel text-caramel"
              />
            </span>
          </span>
        );
      })}
    </div>
  );
}

function RatingSummary({ summary }) {
  const hasRatings = summary.totalReviews > 0;

  function displayRating(value) {
    return hasRatings
      ? `${Number(value).toFixed(1)}/5`
      : "—";
  }

  return (
    <div className="mx-auto mb-12 grid max-w-4xl overflow-hidden rounded-3xl border border-border/70 bg-soft-white shadow-soft md:grid-cols-3">

      <div className="flex flex-col items-center justify-center p-7 text-center sm:p-9">
        <p className="text-xs font-medium uppercase tracking-widest text-coffee">
          Overall Experience
        </p>

        <div className="mt-3 text-4xl font-semibold text-espresso">
          {hasRatings
            ? summary.overallRating.toFixed(1)
            : "—"}

          {hasRatings && (
            <span className="ml-1 text-lg font-normal text-muted">
              /5
            </span>
          )}
        </div>

        <div className="mt-3">
          <RatingStars
            rating={summary.overallRating}
            size={21}
          />
        </div>

        <p className="mt-3 text-xs text-muted">
          Based on {summary.totalReviews} customer{" "}
          {summary.totalReviews === 1
            ? "rating"
            : "ratings"}
        </p>
      </div>

      <div className="flex flex-col items-center justify-center border-t border-border/70 p-7 text-center md:border-l md:border-t-0">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cream text-coffee">
          <Coffee size={24} />
        </div>

        <h3 className="text-sm font-medium text-espresso">
          Food & Beverages
        </h3>

        <p className="mt-2 text-2xl font-semibold text-coffee">
          {displayRating(summary.averageFoodRating)}
        </p>

        <div className="mt-3">
          <RatingStars
            rating={summary.averageFoodRating}
          />
        </div>
      </div>

      <div className="flex flex-col items-center justify-center border-t border-border/70 p-7 text-center md:border-l md:border-t-0">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cream text-coffee">
          <HeartHandshake size={24} />
        </div>

        <h3 className="text-sm font-medium text-espresso">
          Customer Service
        </h3>

        <p className="mt-2 text-2xl font-semibold text-coffee">
          {displayRating(summary.averageServiceRating)}
        </p>

        <div className="mt-3">
          <RatingStars
            rating={summary.averageServiceRating}
          />
        </div>
      </div>

    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <article className="relative flex h-full min-w-0 flex-col rounded-3xl border border-border/70 bg-soft-white p-6 shadow-soft transition-shadow duration-300 hover:shadow-card sm:p-8">

      <Quote
        size={38}
        strokeWidth={1.4}
        className="mb-5 text-caramel"
        aria-hidden="true"
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <RatingStars
          rating={review.overallRating}
          size={17}
        />

        <span className="text-xs font-medium text-coffee">
          {review.overallRating.toFixed(1)}/5
        </span>
      </div>

      <p className="flex-1 whitespace-pre-wrap break-words text-sm italic leading-[1.9] text-muted">
        “{review.comment}”
      </p>

      <div className="mt-7 flex items-center gap-3 border-t border-border/70 pt-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-coffee text-soft-white">
          <Coffee size={21} />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-espresso">
            Anonymous Guest
          </h3>

          {review.verifiedVisit && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#527A46]">
              <ShieldCheck size={14} />
              Verified Visit
            </p>
          )}
        </div>
      </div>

    </article>
  );
}

export default function ReviewsSection() {
  const reduceMotion = useReducedMotion();

  const [summary, setSummary] = useState(null);
  const [reviews, setReviews] = useState([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");

  const requestRef = useRef(null);
  const moreRequestRef = useRef(null);

  const loadReviews = useCallback(async () => {
    requestRef.current?.abort();
    moreRequestRef.current?.abort();

    moreRequestRef.current = null;

    const controller = new AbortController();

    requestRef.current = controller;

    const isCurrent = () =>
      !controller.signal.aborted &&
      requestRef.current === controller;

    setLoading(true);
    setLoadingMore(false);
    setError("");
    setMoreError("");

    setSummary(null);
    setReviews([]);
    setActiveIndex(0);
    setPage(0);
    setHasNext(false);

    try {
      const config = {
        signal: controller.signal,
      };

      const [summaryData, reviewData] =
        await Promise.all([
          publicReviewService.getSummary(config),

          publicReviewService.getReviews(
            0,
            PAGE_SIZE,
            config
          ),
        ]);

      if (!isCurrent()) return;

      const validSummary =
        validateSummary(summaryData);

      const validReviews =
        validateReviews(reviewData, 0);

      setSummary(validSummary);
      setReviews(validReviews.reviews);
      setHasNext(validReviews.hasNext);

    } catch {
      if (!isCurrent()) return;

      setError(
        "We couldn't load our guest reviews right now."
      );

    } finally {
      if (isCurrent()) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadReviews();

    return () => {
      requestRef.current?.abort();
      moreRequestRef.current?.abort();
    };
  }, [loadReviews]);

  async function loadMore() {
    if (
      loading ||
      loadingMore ||
      !hasNext ||
      moreRequestRef.current
    ) {
      return;
    }

    const controller = new AbortController();

    moreRequestRef.current = controller;

    const nextPage = page + 1;

    const isCurrent = () =>
      !controller.signal.aborted &&
      moreRequestRef.current === controller;

    setLoadingMore(true);
    setMoreError("");

    try {
      const data =
        await publicReviewService.getReviews(
          nextPage,
          PAGE_SIZE,
          {
            signal: controller.signal,
          }
        );

      if (!isCurrent()) return;

      const result = validateReviews(
        data,
        nextPage
      );

      setReviews((previous) => {
        const combined = [
          ...previous,
          ...result.reviews,
        ];

        return Array.from(
          new Map(
            combined.map((review) => [
              review.id,
              review,
            ])
          ).values()
        );
      });

      setPage(nextPage);
      setHasNext(result.hasNext);

    } catch {
      if (!isCurrent()) return;

      setMoreError(
        "Unable to load more reviews. Please try again."
      );

    } finally {
      if (isCurrent()) {
        moreRequestRef.current = null;
        setLoadingMore(false);
      }
    }
  }

  function nextReview() {
    if (!reviews.length) return;

    setActiveIndex(
      (previous) =>
        (previous + 1) % reviews.length
    );
  }

  function previousReview() {
    if (!reviews.length) return;

    setActiveIndex(
      (previous) =>
        (previous - 1 + reviews.length) %
        reviews.length
    );
  }

  const visibleReviews = Array.from(
    {
      length: Math.min(3, reviews.length),
    },
    (_, index) =>
      reviews[
        (activeIndex + index) % reviews.length
      ]
  );

  const navigationClass =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-coffee/30 bg-soft-white text-coffee transition-all duration-300 hover:border-coffee hover:bg-coffee hover:text-soft-white";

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
          whileInView={{
            opacity: 1,
            y: 0,
          }}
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
        </motion.div>

        {/* Loading state */}

        {loading && (
          <div
            role="status"
            className="flex min-h-64 flex-col items-center justify-center gap-4 text-coffee"
          >
            <Loader2
              size={36}
              className="motion-safe:animate-spin"
            />

            <p className="text-sm">
              Loading stories from our guests...
            </p>
          </div>
        )}

        {/* Error state */}

        {!loading && error && (
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-3xl border border-border/70 bg-soft-white p-8 text-center"
          >
            <AlertCircle
              size={36}
              className="mx-auto text-coffee"
            />

            <h3 className="mt-4 font-semibold text-espresso">
              Reviews temporarily unavailable
            </h3>

            <p className="mt-2 text-sm text-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={loadReviews}
              className="btn-primary mx-auto mt-6 inline-flex items-center justify-center gap-2"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Actual rating summary */}

        {!loading && !error && summary && (
          <>
            <RatingSummary summary={summary} />

            {/* Empty state */}

            {reviews.length === 0 ? (
              <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-coffee/20 bg-soft-white/70 p-8 text-center sm:p-12">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream text-coffee">
                  <MessageSquare size={29} />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-espresso">
                  Every visit has a story
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Published guest stories will appear
                  here as our customers share their
                  Brew & Bloom experiences.
                </p>
              </div>
            ) : (
              <div
                role="region"
                aria-roledescription="carousel"
                aria-label="Verified customer reviews"
              >
                <div className="overflow-hidden px-1 pb-5">

                  <AnimatePresence
                    mode="wait"
                    initial={false}
                  >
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
                        duration:
                          reduceMotion ? 0 : 0.25,
                      }}
                      className={`mx-auto grid grid-cols-1 gap-6 ${
                        reviews.length === 1
                          ? "max-w-lg"
                          : reviews.length === 2
                          ? "max-w-4xl md:grid-cols-2"
                          : "md:grid-cols-2 lg:grid-cols-3"
                      }`}
                    >
                      {visibleReviews.map(
                        (review, index) => (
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
                            <ReviewCard
                              review={review}
                            />
                          </div>
                        )
                      )}
                    </motion.div>
                  </AnimatePresence>

                </div>

                {/* Carousel navigation */}

                {reviews.length > 1 && (
                  <div className="mt-7 flex items-center justify-center gap-5">
                    <button
                      type="button"
                      onClick={previousReview}
                      aria-label="Previous review"
                      className={navigationClass}
                    >
                      <ChevronLeft size={21} />
                    </button>

                    {reviews.length <= 12 ? (
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {reviews.map(
                          (review, index) => (
                            <button
                              key={review.id}
                              type="button"
                              onClick={() =>
                                setActiveIndex(index)
                              }
                              aria-label={`Show review ${index + 1}`}
                              aria-current={
                                activeIndex === index
                                  ? "true"
                                  : undefined
                              }
                              className="flex h-8 min-w-4 items-center justify-center"
                            >
                              <span
                                className={`h-2 rounded-full transition-all ${
                                  activeIndex === index
                                    ? "w-6 bg-coffee"
                                    : "w-2 bg-coffee/25"
                                }`}
                              />
                            </button>
                          )
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-coffee">
                        {activeIndex + 1} /{" "}
                        {reviews.length}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={nextReview}
                      aria-label="Next review"
                      className={navigationClass}
                    >
                      <ChevronRight size={21} />
                    </button>
                  </div>
                )}

                <p
                  className="sr-only"
                  aria-live="polite"
                >
                  Starting at review{" "}
                  {activeIndex + 1} of{" "}
                  {reviews.length}
                </p>

                {/* Pagination */}

                {hasNext && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="btn-secondary mx-auto inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loadingMore && (
                        <Loader2
                          size={17}
                          className="motion-safe:animate-spin"
                        />
                      )}

                      {loadingMore
                        ? "Loading Reviews..."
                        : "Load More Reviews"}
                    </button>
                  </div>
                )}

                {moreError && (
                  <p
                    role="alert"
                    className="mt-4 text-center text-xs text-red-700"
                  >
                    {moreError}
                  </p>
                )}

              </div>
            )}
          </>
        )}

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