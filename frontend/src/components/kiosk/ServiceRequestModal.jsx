
import { useEffect, useState } from "react";

import {
  BellRing,
  GlassWater,
  Utensils,
  MessageCircle,
  X,
  Clock3,
  CheckCircle2,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const REQUEST_TYPES = [
  {
    value: "CALL_WAITER",
    label: "Call Waiter",
    description: "Speak to our team",
    icon: BellRing,
  },
  {
    value: "WATER",
    label: "Water",
    description: "Request drinking water",
    icon: GlassWater,
  },
  {
    value: "CUTLERY",
    label: "Cutlery",
    description: "Request utensils",
    icon: Utensils,
  },
  {
    value: "OTHER",
    label: "Other",
    description: "Additional assistance",
    icon: MessageCircle,
  },
];

export default function ServiceRequestModal({
  onClose,
  request,
  isLoading,
  isMutating,
  needsRefresh,
  error,
  hasActiveRequest,
  createRequest,
  cancelRequest,
  refreshRequest,
}) {
  const [selectedType, setSelectedType] =
    useState("CALL_WAITER");

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isMutating) {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () =>
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
  }, [onClose, isMutating]);

  const selectedRequest = REQUEST_TYPES.find(
    (item) => item.value === request?.requestType
  );

  const isAccepted =
    request?.status === "ACCEPTED";

  const isCompleted =
    request?.status === "COMPLETED";

  const isCancelled =
    request?.status === "CANCELLED";

  const showStatus =
    hasActiveRequest ||
    isCompleted ||
    isCancelled;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!isMutating) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-request-title"
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-[#FFFCF8] p-5 shadow-2xl sm:p-8"
      >
        {/* Close button */}

        <button
          type="button"
          aria-label="Close assistance dialog"
          onClick={onClose}
          disabled={isMutating}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#F5EFE6] text-[#6F4E37] transition hover:bg-[#E9DFD2] disabled:opacity-50"
        >
          <X size={21} />
        </button>

        {/* Header */}

        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-[#C68E58]/15 text-[#6F4E37]">
            <BellRing size={31} />
          </div>

          <h2
            id="service-request-title"
            className="text-2xl font-semibold text-[#2D1B14]"
          >
            Need assistance?
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#6F4E37]">
            We're here to make your visit more enjoyable.
          </p>
        </div>

        {/* Error message */}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4"
          >
            <div className="flex items-start gap-2 text-sm text-red-700">
              <AlertCircle
                size={18}
                className="shrink-0"
              />

              <span>{error}</span>
            </div>

            {needsRefresh && (
              <button
                type="button"
                disabled={isMutating}
                onClick={refreshRequest}
                className="mt-3 flex items-center gap-2 text-sm font-semibold text-red-700"
              >
                <RefreshCw size={16} />
                Refresh Request
              </button>
            )}
          </div>
        )}

        {/* Loading */}

        {isLoading ? (
          <div className="flex flex-col items-center gap-3 py-10 text-[#6F4E37]">
            <Loader2
              size={30}
              className="animate-spin"
            />

            <p className="text-sm">
              Checking your request...
            </p>
          </div>
        ) : showStatus ? (
          <div aria-live="polite">
            {/* Current request status */}

            <div className="rounded-3xl border border-[#E8DCCE] bg-[#F5EFE6] p-6 text-center">
              <div
                className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
                  isCancelled
                    ? "bg-gray-200 text-gray-600"
                    : isAccepted || isCompleted
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                }`}
              >
                {isCancelled ? (
                  <X size={32} />
                ) : isAccepted || isCompleted ? (
                  <CheckCircle2 size={32} />
                ) : (
                  <Clock3 size={32} />
                )}
              </div>

              <h3 className="text-xl font-semibold text-[#2D1B14]">
                {isCancelled
                  ? "Request cancelled"
                  : isCompleted
                    ? "Request completed!"
                    : isAccepted
                      ? "We're on our way!"
                      : "Request sent!"}
              </h3>

              <p className="mt-2 text-sm font-medium text-[#6F4E37]">
                {selectedRequest?.label ||
                  "Service assistance"}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#6F4E37]">
                {isCancelled
                  ? "Your service request has been cancelled."
                  : isCompleted
                    ? "Thank you for your patience. Enjoy your visit!"
                    : isAccepted
                      ? "A member of our team has accepted your request."
                      : "Please relax. Our team will be with you shortly."}
              </p>

              {hasActiveRequest && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#6F4E37]">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isAccepted
                        ? "bg-green-500"
                        : "animate-pulse bg-amber-500"
                    }`}
                  />

                  {isAccepted
                    ? "Accepted"
                    : "Waiting for staff"}
                </div>
              )}
            </div>

            {/* Cancel request */}

            {request?.status === "PENDING" && (
              <button
                type="button"
                disabled={isMutating || needsRefresh}
                onClick={cancelRequest}
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#DCCBBA] px-4 py-3 text-sm font-semibold text-[#6F4E37] transition hover:bg-[#F5EFE6] disabled:opacity-50"
              >
                {isMutating && (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                )}

                Cancel Request
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              disabled={isMutating}
              className="mt-3 flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#6F4E37] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4B3023] disabled:opacity-50"
            >
              {hasActiveRequest
                ? "Continue Browsing"
                : "Done"}
            </button>
          </div>
        ) : (
          <>
            {/* Request options */}

            <div className="grid grid-cols-2 gap-3">
              {REQUEST_TYPES.map((item) => {
                const Icon = item.icon;

                const selected =
                  selectedType === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={selected}
                    disabled={isMutating || needsRefresh}
                    onClick={() =>
                      setSelectedType(item.value)
                    }
                    className={`flex min-h-[125px] flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center transition disabled:opacity-50 ${
                      selected
                        ? "border-[#C68E58] bg-[#C68E58]/10 ring-1 ring-[#C68E58]"
                        : "border-[#E8DCCE] bg-white hover:border-[#C68E58] hover:bg-[#F5EFE6]"
                    }`}
                  >
                    <Icon
                      size={27}
                      className="text-[#6F4E37]"
                    />

                    <span className="text-sm font-semibold text-[#2D1B14]">
                      {item.label}
                    </span>

                    <span className="text-[11px] leading-relaxed text-[#6F4E37]">
                      {item.description}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Submit button */}

            <button
              type="button"
              disabled={isMutating || needsRefresh}
              onClick={() =>
                createRequest(selectedType)
              }
              className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#6F4E37] px-5 py-3 font-semibold text-white shadow-lg transition hover:bg-[#4B3023] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isMutating ? (
                <>
                  <Loader2
                    size={20}
                    className="animate-spin"
                  />

                  Sending Request...
                </>
              ) : (
                <>
                  <BellRing size={20} />

                  Send Request
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs text-[#8B7463]">
              Our team will be with you shortly.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
