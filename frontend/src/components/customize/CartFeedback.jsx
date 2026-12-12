import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
  X,
} from "lucide-react";

export default function CartFeedback({
  successMessage = "",
  error = "",
  needsRefresh = false,
  isRefreshing = false,
  onDismiss,
  onRefresh,
  onViewCart,
}) {
  if (
    !successMessage &&
    !error &&
    !needsRefresh
  ) {
    return null;
  }

  return (
    <div className="space-y-3">

      {successMessage && !error && (

        <div
          role="status"
          className="rounded-2xl border border-sage/40 bg-sage/10 p-4"
        >

          <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage/25 text-success">

              <CheckCircle2 size={22} />

            </div>

            <div className="min-w-0 flex-1">

              <h3 className="text-sm font-semibold text-success">
                Added Successfully!
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                {successMessage}
              </p>

            </div>

            <button
              type="button"
              aria-label="Dismiss message"
              onClick={onDismiss}
              className="rounded-full p-1 text-muted transition hover:bg-sage/20"
            >

              <X size={16} />

            </button>

          </div>

          {typeof onViewCart === "function" && (

            <button
              type="button"
              onClick={onViewCart}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-success px-4 py-3 text-xs font-semibold text-white transition hover:opacity-90"
            >

              <ShoppingBag size={15} />

              View Shopping Cart

              <ArrowRight size={15} />

            </button>

          )}

        </div>

      )}

      {(error || needsRefresh) && (

        <div
          role="alert"
          className="rounded-2xl border border-danger/20 bg-danger/5 p-4"
        >

          <div className="flex items-start gap-3">

            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-danger"
            />

            <div className="min-w-0 flex-1">

              <h3 className="text-sm font-semibold text-danger">
                Cart Notice
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-muted">

                {error ||
                  "Refresh your cart before continuing."}

              </p>

            </div>

            {!needsRefresh && (

              <button
                type="button"
                aria-label="Dismiss error"
                onClick={onDismiss}
                className="rounded-full p-1 text-muted transition hover:bg-danger/10"
              >

                <X size={16} />

              </button>

            )}

          </div>

          {needsRefresh && (

            <button
              type="button"
              disabled={isRefreshing}
              onClick={onRefresh}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-coffee px-4 py-3 text-xs font-semibold text-coffee transition hover:bg-coffee hover:text-white disabled:opacity-50"
            >

              {isRefreshing ? (

                <LoaderCircle
                  size={15}
                  className="animate-spin"
                />

              ) : (

                <RefreshCw size={15} />

              )}

              {isRefreshing
                ? "Refreshing..."
                : "Refresh Cart"}

            </button>

          )}

        </div>

      )}

    </div>
  );
}