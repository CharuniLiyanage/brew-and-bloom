import {
  AlertCircle,
  X,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

export default function KioskErrorNotification({
  message,
  onDismiss,
  onRetry,
  isRetrying = false,
  needsRefresh = false,
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="
        fixed left-1/2 top-24 z-[90]
        w-[calc(100%-32px)] max-w-lg
        -translate-x-1/2
        rounded-2xl border border-red-200
        bg-[#FFFCF8] p-4 shadow-xl
      "
    >
      <div className="flex items-start gap-3">

        <div
          className="
            flex h-11 w-11 shrink-0
            items-center justify-center
            rounded-xl bg-red-50 text-red-600
          "
        >
          <AlertCircle size={23} />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="text-sm font-semibold text-[#2D1B14]">
            {needsRefresh
              ? "Cart refresh required"
              : "Something went wrong"}
          </h3>

          <p className="mt-1 break-words text-sm leading-relaxed text-[#6F4E37]">
            {message}
          </p>

          {onRetry && (
            <button
              type="button"
              disabled={isRetrying}
              onClick={onRetry}
              className="
                mt-3 inline-flex min-h-12
                items-center gap-2 rounded-xl
                bg-[#F5EFE6] px-4 py-2
                text-sm font-semibold
                text-[#6F4E37]
                disabled:opacity-50
              "
            >
              {isRetrying ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <RefreshCw size={17} />
              )}

              {isRetrying
                ? "Refreshing..."
                : needsRefresh
                  ? "Refresh Cart"
                  : "Try Again"}
            </button>
          )}

        </div>

        {onDismiss && (
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={onDismiss}
            className="
              flex h-12 w-12 shrink-0
              items-center justify-center
              rounded-xl text-[#6F4E37]
              hover:bg-[#F5EFE6]
            "
          >
            <X size={20} />
          </button>
        )}

      </div>
    </div>
  );
}