import { useState } from "react";

import {
  Coffee,
  HeartHandshake,
  Send,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import StarRating from "./StarRating";

export default function CustomerRatingForm({
  onSubmit,
  onSkip,
  isSubmitting = false,
  pendingReview = null,
  error = "",
}) {
  const [foodRating, setFoodRating] = useState(0);

  const [serviceRating, setServiceRating] =
    useState(0);

  const [comment, setComment] = useState("");

  const [publicationConsent, setPublicationConsent] =
    useState(false);

  const disabled =
    isSubmitting || Boolean(pendingReview);

  const canSubmit =
    foodRating > 0 &&
    serviceRating > 0 &&
    !isSubmitting;

  async function handleSubmit(event) {
    event.preventDefault();

    if (!canSubmit && !pendingReview) {
      return;
    }

    await onSubmit({
      foodRating,
      serviceRating,
      comment,
      publicationConsent:
        Boolean(comment.trim()) && publicationConsent,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-[#2D1B14] sm:text-3xl">
          How was your experience?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#6F4E37]">
          Your feedback helps us make every visit
          a little more special.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StarRating
          label="Food & Beverages"
          value={foodRating}
          onChange={setFoodRating}
          disabled={disabled}
          icon={Coffee}
        />

        <StarRating
          label="Customer Service"
          value={serviceRating}
          onChange={setServiceRating}
          disabled={disabled}
          icon={HeartHandshake}
        />
      </div>

      <div>
        <label
          htmlFor="customer-feedback"
          className="text-sm font-medium text-[#2D1B14]"
        >
          Additional feedback
          <span className="ml-2 font-normal text-[#A67B5B]">
            (Optional)
          </span>
        </label>

        <textarea
          id="customer-feedback"
          value={comment}
          onChange={(event) =>
            {
              setComment(event.target.value);

              if (!event.target.value.trim()) {
                setPublicationConsent(false);
              }
            }
          }
          disabled={disabled}
          maxLength={500}
          rows={4}
          placeholder="Tell us about your experience..."
          className="mt-3 w-full resize-none rounded-2xl border border-[#6F4E37]/20 bg-[#FFFCF8] p-4 text-sm outline-none focus:border-[#C68E58] disabled:opacity-60"
        />

        <p className="mt-1 text-right text-xs text-[#A67B5B]">
          {comment.length}/500
        </p>
      </div>

      <div className="rounded-2xl border border-[#6F4E37]/10 bg-[#F5EFE6]/60 p-4 sm:p-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={publicationConsent}
            disabled={disabled || !comment.trim()}
            onChange={(event) =>
              setPublicationConsent(event.target.checked)
            }
            className="mt-1 h-5 w-5 shrink-0 accent-[#6F4E37]"
          />

          <span className="text-sm leading-relaxed text-[#2D1B14]">
            Allow Brew & Bloom to publish my review
            anonymously on its website.
          </span>
        </label>

        <p className="ml-8 mt-2 text-xs leading-relaxed text-[#6F4E37]">
          This is optional. Your ratings will still help us
          improve. Please do not include personal information
          in your feedback.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p>{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={
          isSubmitting ||
          (!canSubmit && !pendingReview)
        }
        className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#6F4E37] px-6 py-4 font-medium text-white transition hover:bg-[#4B3023] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? (
          <>
            <Loader2
              size={20}
              className="animate-spin"
            />
            Submitting Feedback...
          </>
        ) : (
          <>
            <Send size={19} />

            {pendingReview
              ? "Retry Feedback"
              : "Submit Feedback"}
          </>
        )}
      </button>

      <button
        type="button"
        disabled={isSubmitting}
        onClick={onSkip}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-[#6F4E37] hover:bg-[#F5EFE6] disabled:opacity-50"
      >
        Skip & Finish

        <ArrowRight size={17} />
      </button>
    </form>
  );
}