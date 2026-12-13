
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Star,
  Coffee,
  HeartHandshake,
  MessageSquare,
  RefreshCw,
  Search,
  AlertCircle,
  Loader2,
  Globe,
  EyeOff,
  ShieldCheck,
} from "lucide-react";

import AdminPageHeader from "../../components/admin/AdminPageHeader";
import adminReviewService from "../../services/adminReviewService";
import useAuthStore from "../../store/authStore";

function formatRating(value) {
  const number = Number(value);

  return value != null && Number.isFinite(number)
    ? number.toFixed(2)
    : "—";
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Colombo",
  }).format(date);
}

function RatingStars({ value }) {
  const rating = Number(value) || 0;

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={17}
          aria-hidden="true"
          className={
            star <= rating
              ? "fill-[#C68E58] text-[#C68E58]"
              : "text-[#D8CBBE]"
          }
        />
      ))}

      <span className="ml-2 text-xs font-semibold text-[#6F4E37]">
        {rating}/5
      </span>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}) {
  return (
    <article className="rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#6F4E37]">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-semibold text-[#2D1B14]">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={22} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#A67B5B]">
        {description}
      </p>
    </article>
  );
}

function RatingDistribution({ reviews, field, title }) {
  const distribution = [5, 4, 3, 2, 1].map((rating) => {
    const count = reviews.filter(
      (review) => Number(review[field]) === rating
    ).length;

    return {
      rating,
      count,
      percentage: reviews.length
        ? (count / reviews.length) * 100
        : 0,
    };
  });

  return (
    <section className="rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-6">
      <h2 className="font-semibold text-[#2D1B14]">
        {title}
      </h2>

      <p className="mt-1 text-xs text-[#A67B5B]">
        Distribution of customer ratings
      </p>

      <div className="mt-6 space-y-4">
        {distribution.map((item) => (
          <div
            key={item.rating}
            className="flex items-center gap-3"
          >
            <div className="flex w-9 shrink-0 items-center gap-1 text-sm">
              {item.rating}
              <Star
                size={13}
                className="fill-[#C68E58] text-[#C68E58]"
              />
            </div>

            <div
              role="meter"
              aria-label={`${item.rating} star ratings`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(item.percentage)}
              className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F5EFE6]"
            >
              <div
                className="h-full rounded-full bg-[#C68E58] transition-all"
                style={{
                  width: `${item.percentage}%`,
                }}
              />
            </div>

            <span className="w-9 text-right text-xs font-medium text-[#6F4E37]">
              {item.count}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ReviewCard({
  review,
  onModerate,
  moderating,
  actionsDisabled,
}) {
  const hasConsent =
    review.publicationConsent === true &&
    Boolean(review.comment?.trim());

  const published =
    hasConsent &&
    review.publicationStatus === "PUBLISHED";

  const pending =
    hasConsent &&
    review.publicationStatus === "PENDING";

  const statusLabel = !hasConsent
    ? "Private"
    : published
    ? "Published"
    : pending
    ? "Pending Approval"
    : "Hidden";

  const statusClass = published
    ? "bg-[#9CAF88]/25 text-[#527A46]"
    : pending
    ? "bg-amber-50 text-amber-800"
    : "bg-[#F5EFE6] text-[#6F4E37]";
  return (
    <article className="min-w-0 rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#6F4E37]">
            <Coffee size={21} />
          </div>

          <div>
            <h3 className="font-semibold text-[#2D1B14]">
              Table {review.tableNumber}
            </h3>

            <p className="mt-1 break-all text-xs text-[#A67B5B]">
              Bill #{review.billNumber}
            </p>
          </div>
        </div>

        <span className="text-xs text-[#A67B5B]">
          {formatDate(review.createdAt)}
        </span>
      </div>

      <div className="my-5 space-y-4 border-y border-[#6F4E37]/10 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#6F4E37]">
            Food & Beverages
          </span>

          <RatingStars value={review.foodRating} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#6F4E37]">
            Customer Service
          </span>

          <RatingStars value={review.serviceRating} />
        </div>
      </div>

      <div className="rounded-xl bg-[#F5EFE6]/70 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#6F4E37]">
          <MessageSquare size={14} />
          Customer Feedback
        </div>

        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#2D1B14]">
          {review.comment?.trim() ||
            "No additional feedback provided."}
        </p>
      </div>

      <div className="mt-4 space-y-3 border-t border-[#6F4E37]/10 pt-4">

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-medium text-[#6F4E37]">
            <ShieldCheck size={16} />
            Website Publication
          </span>

          <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>
            {statusLabel}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-[#6F4E37]">
          {hasConsent
            ? "Customer has consented to anonymous publication."
            : "This feedback is private and cannot be published."}
        </p>

        {hasConsent && (
          <div className="flex flex-wrap justify-end gap-2">

            {!published && (
              <button
                type="button"
                disabled={actionsDisabled}
                onClick={() =>
                  onModerate(review, "PUBLISHED")
                }
                className="flex min-h-10 items-center gap-2 rounded-xl bg-[#6F4E37] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#4B3023] disabled:opacity-50"
              >
                {moderating ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Globe size={15} />
                )}

                Publish Review
              </button>
            )}

            {(published || pending) && (
              <button
                type="button"
                disabled={actionsDisabled}
                onClick={() =>
                  onModerate(review, "HIDDEN")
                }
                className="flex min-h-10 items-center gap-2 rounded-xl border border-[#6F4E37]/20 px-4 py-2 text-xs font-medium text-[#6F4E37] transition hover:bg-[#F5EFE6] disabled:opacity-50"
              >
                <EyeOff size={15} />
                Hide Review
              </button>
            )}

          </div>
        )}
      </div>
    </article>
  );
}

export default function AdminReviewsPage() {
  const token = useAuthStore(
    (state) => state.accessToken
  );

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [foodFilter, setFoodFilter] = useState("ALL");
  const [serviceFilter, setServiceFilter] = useState("ALL");
  const [commentFilter, setCommentFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("NEWEST");
  const [page, setPage] = useState(1);

  const requestRef = useRef(null);

  const moderationLock = useRef(false);

  const [moderatingId, setModeratingId] =
    useState(null);

  const [publicationFilter, setPublicationFilter] =
    useState("ALL");

  const [moderationMessage, setModerationMessage] =
    useState("");

  const pageSize = 12;

  const loadReviews = useCallback(async () => {
    requestRef.current?.abort();

    const controller = new AbortController();
    requestRef.current = controller;

    const isCurrent = () =>
      !controller.signal.aborted &&
      requestRef.current === controller &&
      useAuthStore.getState().accessToken === token;

    setLoading(true);
    setError("");

    try {
      const config = {
        signal: controller.signal,
      };

      const [reviewData, summaryData] =
        await Promise.all([
          adminReviewService.getReviews(token, config),
          adminReviewService.getSummary(token, config),
        ]);

      if (!isCurrent()) return;

      if (
        !Array.isArray(reviewData) ||
        !summaryData ||
        !Number.isFinite(Number(summaryData.totalReviews))
      ) {
        throw new Error("Invalid review data received.");
      }

      setReviews(reviewData);
      setSummary(summaryData);
    } catch (err) {
      if (!isCurrent()) return;

      const status = err.response?.status;

      if (status === 401) {
        setReviews([]);
        setSummary(null);
        setError("Your session has expired. Please sign in again.");
      } else if (status === 403) {
        setReviews([]);
        setSummary(null);
        setError("You do not have permission to view reviews.");
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load customer reviews."
        );
      }
    } finally {
      if (isCurrent()) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    setReviews([]);
    setSummary(null);
    loadReviews();

    return () => {
      requestRef.current?.abort();
    };
  }, [loadReviews]);

  async function handleModerate(review, status) {
    if (
      moderationLock.current ||
      loading ||
      !token ||
      !review.publicationConsent
    ) {
      return;
    }

    if (
      status === "PUBLISHED" &&
      !window.confirm(
        "Publish this anonymous review? Check that it contains no personal information."
      )
    ) {
      return;
    }

    moderationLock.current = true;

    setModeratingId(review.id);
    setModerationMessage("");
    setError("");

    try {
      await adminReviewService.moderateReview(
        token,
        review.id,
        status
      );

      if (
        useAuthStore.getState().accessToken !== token
      ) {
        return;
      }

      setReviews((previous) =>
        previous.map((item) =>
          item.id === review.id
            ? { ...item, publicationStatus: status }
            : item
        )
      );

      setModerationMessage(
        status === "PUBLISHED"
          ? "Review published successfully."
          : "Review hidden from the public website."
      );

      await loadReviews();

    } catch (err) {
      if (
        useAuthStore.getState().accessToken === token
      ) {
        setError(
          err.response?.data?.message ||
          "Unable to update review publication. Refresh and try again."
        );
      }
    } finally {
      moderationLock.current = false;
      setModeratingId(null);
    }
  }

  const filteredReviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reviews
      .filter((review) => {
        const matchesSearch =
          !query ||
          [
            review.tableNumber,
            review.billNumber,
            review.comment,
          ].some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(query)
          );

        const matchesFood =
          foodFilter === "ALL" ||
          Number(review.foodRating) === Number(foodFilter);

        const matchesService =
          serviceFilter === "ALL" ||
          Number(review.serviceRating) === Number(serviceFilter);

        const hasComment = Boolean(review.comment?.trim());

        const matchesComment =
          commentFilter === "ALL" ||
          (commentFilter === "WITH" && hasComment) ||
          (commentFilter === "WITHOUT" && !hasComment);

        const matchesPublication =
          publicationFilter === "ALL" ||
          (
            publicationFilter === "PRIVATE"
              ? !review.publicationConsent
              : review.publicationConsent === true &&
                review.publicationStatus === publicationFilter
          );

        return (
          matchesSearch &&
          matchesFood &&
          matchesService &&
          matchesComment &&
          matchesPublication
        );
      })
      .sort((a, b) => {
        const dateA = Date.parse(a.createdAt) || 0;
        const dateB = Date.parse(b.createdAt) || 0;

        const ratingA =
          (Number(a.foodRating) + Number(a.serviceRating)) / 2;

        const ratingB =
          (Number(b.foodRating) + Number(b.serviceRating)) / 2;

        if (sortBy === "OLDEST") return dateA - dateB;

        if (sortBy === "HIGHEST") {
          return ratingB - ratingA || dateB - dateA;
        }

        if (sortBy === "LOWEST") {
          return ratingA - ratingB || dateB - dateA;
        }

        return dateB - dateA;
      });
  }, [
    reviews,
    publicationFilter,
    search,
    foodFilter,
    serviceFilter,
    commentFilter,
    sortBy,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    publicationFilter,
    search,
    foodFilter,
    serviceFilter,
    commentFilter,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleReviews = filteredReviews.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const hasRatings = Number(summary?.totalReviews) > 0;

  function average(value) {
    return hasRatings
      ? `${formatRating(value)}/5`
      : "—";
  }

  function resetFilters() {
    setSearch("");
    setFoodFilter("ALL");
    setServiceFilter("ALL");
    setCommentFilter("ALL");
    setPublicationFilter("ALL");
    setSortBy("NEWEST");
    setPage(1);
  }

  const selectClass =
    "min-h-11 w-full rounded-xl border border-[#6F4E37]/15 bg-white px-3 text-xs text-[#2D1B14]";

  return (
    <div className="space-y-6 text-[#2D1B14]">
      <AdminPageHeader
        title="Reviews & Ratings"
        eyebrow="Customer Experience"
        description="Monitor customer satisfaction and feedback."
        icon={Star}
        actionLabel={loading ? "Refreshing..." : "Refresh Reviews"}
        actionIcon={RefreshCw}
        onAction={loadReviews}
        actionDisabled={loading || Boolean(moderatingId)}
      />

      {moderationMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl bg-[#9CAF88]/20 p-4 text-sm text-[#527A46]"
        >
          <span>{moderationMessage}</span>

          <button
            type="button"
            onClick={() => setModerationMessage("")}
            className="text-xs font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} className="shrink-0" />

          <div>
            <p>{error}</p>

            {summary && (
              <p className="mt-1 text-xs">
                Showing previously loaded data.
              </p>
            )}
          </div>
        </div>
      )}

      {loading && !summary ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2
            size={34}
            className="animate-spin text-[#6F4E37]"
          />
        </div>
      ) : summary ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            <SummaryCard
              title="Total Reviews"
              value={summary.totalReviews}
              description="Feedback from completed visits"
              icon={MessageSquare}
              color="bg-[#6F4E37]/10 text-[#6F4E37]"
            />

            <SummaryCard
              title="Overall Rating"
              value={average(summary.overallRating)}
              description="Combined customer satisfaction"
              icon={Star}
              color="bg-[#C68E58]/20 text-[#A66B35]"
            />

            <SummaryCard
              title="Food & Beverages"
              value={average(summary.averageFoodRating)}
              description="Average food and drink rating"
              icon={Coffee}
              color="bg-[#F5EFE6] text-[#6F4E37]"
            />

            <SummaryCard
              title="Customer Service"
              value={average(summary.averageServiceRating)}
              description="Average service experience"
              icon={HeartHandshake}
              color="bg-[#9CAF88]/25 text-[#527A46]"
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <RatingDistribution
              reviews={reviews}
              field="foodRating"
              title="Food & Beverage Ratings"
            />

            <RatingDistribution
              reviews={reviews}
              field="serviceRating"
              title="Customer Service Ratings"
            />
          </div>

          <section className="rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">
                  Customer Feedback
                </h2>

                <p className="mt-1 text-xs text-[#A67B5B]">
                  Showing {filteredReviews.length} of{" "}
                  {reviews.length} reviews
                </p>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-[#6F4E37]/20 px-4 py-2 text-xs font-medium text-[#6F4E37]"
              >
                Clear Filters
              </button>
            </div>

            <div className="relative mt-5">
              <Search
                size={18}
                className="absolute left-3 top-3 text-[#A67B5B]"
              />

              <input
                type="search"
                aria-label="Search reviews"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search table, bill number or feedback..."
                className="min-h-11 w-full rounded-xl border border-[#6F4E37]/15 bg-white pl-10 pr-4 text-sm"
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <label className="space-y-2 text-xs font-medium">
                <span>Food Rating</span>

                <select
                  value={foodFilter}
                  onChange={(event) =>
                    setFoodFilter(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="ALL">All ratings</option>

                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} Star{rating !== 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-xs font-medium">
                <span>Service Rating</span>

                <select
                  value={serviceFilter}
                  onChange={(event) =>
                    setServiceFilter(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="ALL">All ratings</option>

                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} Star{rating !== 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-xs font-medium">
                <span>Feedback</span>

                <select
                  value={commentFilter}
                  onChange={(event) =>
                    setCommentFilter(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="ALL">All reviews</option>
                  <option value="WITH">With comments</option>
                  <option value="WITHOUT">Without comments</option>
                </select>
              </label>

              <label className="space-y-2 text-xs font-medium">
                <span>Publication</span>

                <select
                  value={publicationFilter}
                  onChange={(event) =>
                    setPublicationFilter(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="ALL">All statuses</option>
                  <option value="PENDING">Pending approval</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="HIDDEN">Hidden</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </label>

              <label className="space-y-2 text-xs font-medium">
                <span>Sort By</span>

                <select
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value)
                  }
                  className={selectClass}
                >
                  <option value="NEWEST">Newest first</option>
                  <option value="OLDEST">Oldest first</option>
                  <option value="HIGHEST">Highest rating</option>
                  <option value="LOWEST">Lowest rating</option>
                </select>
              </label>
            </div>
          </section>

          {visibleReviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#6F4E37]/20 bg-[#FFFCF8] p-12 text-center">
              <Star
                size={38}
                className="mx-auto text-[#C68E58]"
              />

              <h3 className="mt-4 font-semibold">
                {reviews.length
                  ? "No matching reviews"
                  : "No customer reviews yet"}
              </h3>

              <p className="mt-2 text-xs text-[#6F4E37]">
                {reviews.length
                  ? "Try changing your search or filters."
                  : "Customer feedback will appear here after completed visits."}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {visibleReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  onModerate={handleModerate}
                  moderating={moderatingId === review.id}
                  actionsDisabled={
                    loading || Boolean(moderatingId)
                  }
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setPage(currentPage - 1)
                }
                className="rounded-xl border border-[#6F4E37]/20 bg-[#FFFCF8] px-5 py-3 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-xs text-[#6F4E37]">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setPage(currentPage + 1)
                }
                className="rounded-xl border border-[#6F4E37]/20 bg-[#FFFCF8] px-5 py-3 text-xs font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl bg-[#FFFCF8] p-10 text-center">
          <p className="text-sm text-[#6F4E37]">
            Review data is unavailable.
          </p>

          <button
            type="button"
            onClick={loadReviews}
            className="mt-4 rounded-xl bg-[#6F4E37] px-5 py-3 text-sm text-white"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
