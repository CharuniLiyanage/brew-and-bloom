
import { useEffect, useState } from "react";

import {
  BellRing,
  GlassWater,
  Utensils,
  MessageCircle,
  X,
  Clock3,
  CheckCircle2,
  RefreshCw,
  Loader2,
  AlertCircle,
  Armchair,
  UserRound,
} from "lucide-react";

const REQUEST_TYPES = {
  CALL_WAITER: {
    label: "Call Waiter",
    icon: BellRing,
  },
  WATER: {
    label: "Request Water",
    icon: GlassWater,
  },
  CUTLERY: {
    label: "Request Cutlery",
    icon: Utensils,
  },
  OTHER: {
    label: "Other Assistance",
    icon: MessageCircle,
  },
};

function formatTime(value) {
  if (!value) return "Unknown time";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }

  return date.toLocaleTimeString("en-LK", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  });
}

function formatElapsed(value) {
  if (!value) return "";

  const timestamp = new Date(value).getTime();

  if (!Number.isFinite(timestamp)) return "";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 1000)
  );

  if (seconds < 60) {
    return "Just now";
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  return `${hours}h ${minutes % 60}m ago`;
}

function RequestCard({
  request,
  busyId,
  disabled,
  onAccept,
  onComplete,
}) {
  const type =
    REQUEST_TYPES[request.requestType] ||
    REQUEST_TYPES.OTHER;

  const Icon = type.icon;

  const isPending = request.status === "PENDING";

  const isBusy = busyId === request.id;

  return (
    <article
      className={`rounded-2xl border bg-[#FFFCF8] p-4 shadow-sm ${
        isPending
          ? "border-amber-200"
          : "border-blue-200"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
            isPending
              ? "bg-amber-100 text-amber-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          <Icon size={25} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Armchair
              size={17}
              className="text-[#A67B5B]"
            />

            <h3 className="font-semibold text-[#2D1B14]">
              Table {request.tableNumber}
            </h3>
          </div>

          <p className="mt-1 text-sm font-medium text-[#6F4E37]">
            {type.label}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
            isPending
              ? "bg-amber-100 text-amber-800"
              : "bg-blue-100 text-blue-800"
          }`}
        >
          {request.status}
        </span>
      </div>

      <div className="mt-4 space-y-2 rounded-xl bg-[#F5EFE6] p-3">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6F4E37]">
          <span className="flex items-center gap-2">
            <Clock3 size={15} />

            Requested at {formatTime(request.createdAt)}
          </span>

          <span className="font-medium">
            {formatElapsed(request.createdAt)}
          </span>
        </div>

        {!isPending && request.acceptedBy && (
          <div className="flex items-center gap-2 text-xs text-[#6F4E37]">
            <UserRound size={15} />

            <span className="break-all">
              Accepted by {request.acceptedBy}
            </span>
          </div>
        )}

        {!isPending && request.acceptedAt && (
          <p className="text-xs text-[#6F4E37]">
            Accepted at {formatTime(request.acceptedAt)}
          </p>
        )}
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          isPending
            ? onAccept(request.id)
            : onComplete(request.id)
        }
        className={`mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
          isPending
            ? "bg-[#6F4E37] hover:bg-[#4B3023]"
            : "bg-green-700 hover:bg-green-800"
        }`}
      >
        {isBusy ? (
          <Loader2
            size={18}
            className="animate-spin"
          />
        ) : (
          <CheckCircle2 size={18} />
        )}

        {isBusy
          ? "Updating..."
          : isPending
            ? "Accept Request"
            : "Complete Request"}
      </button>
    </article>
  );
}

export default function ServiceRequestPanel({
  onClose,
  requests,
  pendingCount,
  acceptedCount,
  isLoading,
  isRefreshing,
  busyId,
  needsRefresh,
  error,
  refreshRequests,
  acceptRequest,
  completeRequest,
}) {
  const [filter, setFilter] = useState("ALL");

  const [, setClock] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock((value) => value + 1);
    }, 15000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onClose]);

  const visibleRequests = requests
    .filter(
      (request) =>
        filter === "ALL" ||
        request.status === filter
    )
    .sort((first, second) => {
      if (first.status !== second.status) {
        return first.status === "PENDING" ? -1 : 1;
      }

      return (
        new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime()
      );
    });

  const actionsDisabled =
    Boolean(busyId) ||
    isRefreshing ||
    needsRefresh;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-service-request-title"
        onClick={(event) => event.stopPropagation()}
        className="absolute inset-y-0 right-0 flex h-full w-full max-w-lg flex-col bg-[#F5EFE6] text-[#2D1B14] shadow-2xl"
      >
        {/* Panel header */}

        <header className="shrink-0 bg-[#2D1B14] p-5 text-white sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#C68E58]/15 text-[#C68E58]">
              <BellRing size={26} />
            </div>

            <div className="flex-1">
              <h2
                id="staff-service-request-title"
                className="text-xl font-semibold"
              >
                Service Requests
              </h2>

              <p className="mt-1 text-xs text-[#D7B89C]">
                Manage customer assistance requests
              </p>
            </div>

            <button
              type="button"
              aria-label="Close service requests"
              onClick={onClose}
              className="rounded-xl bg-white/10 p-3 transition hover:bg-white/20"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#D7B89C]">
              <span
                className={`h-2 w-2 rounded-full ${
                  needsRefresh
                    ? "bg-red-400"
                    : isLoading
                      ? "bg-amber-400"
                      : "animate-pulse bg-green-400"
                }`}
              />

              {needsRefresh
                ? "Refresh required"
                : isLoading
                  ? "Connecting..."
                  : "Auto-refresh enabled"}
            </div>

            <button
              type="button"
              disabled={
                isRefreshing || Boolean(busyId)
              }
              onClick={refreshRequests}
              className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={
                  isRefreshing ? "animate-spin" : ""
                }
              />

              Refresh
            </button>
          </div>
        </header>

        {/* Request counters */}

        <div className="grid shrink-0 grid-cols-2 gap-3 p-4 sm:p-5">
          <button
            type="button"
            onClick={() => setFilter("PENDING")}
            aria-pressed={filter === "PENDING"}
            className={`rounded-2xl border bg-amber-50 p-4 text-left ${
              filter === "PENDING"
                ? "border-amber-500"
                : "border-amber-200"
            }`}
          >
            <p className="flex items-center gap-2 text-xs font-medium text-amber-800">
              <Clock3 size={16} />
              Pending
            </p>

            <p className="mt-2 text-3xl font-semibold text-amber-800">
              {pendingCount}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setFilter("ACCEPTED")}
            aria-pressed={filter === "ACCEPTED"}
            className={`rounded-2xl border bg-blue-50 p-4 text-left ${
              filter === "ACCEPTED"
                ? "border-blue-500"
                : "border-blue-200"
            }`}
          >
            <p className="flex items-center gap-2 text-xs font-medium text-blue-800">
              <CheckCircle2 size={16} />
              Accepted
            </p>

            <p className="mt-2 text-3xl font-semibold text-blue-800">
              {acceptedCount}
            </p>
          </button>
        </div>

        {/* Filters */}

        <div className="flex shrink-0 flex-wrap gap-2 px-4 pb-4 sm:px-5">
          {[
            { value: "ALL", label: "All Requests" },
            { value: "PENDING", label: "Pending" },
            { value: "ACCEPTED", label: "Accepted" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-xl px-4 py-2.5 text-xs font-medium transition ${
                filter === item.value
                  ? "bg-[#6F4E37] text-white"
                  : "bg-[#FFFCF8] text-[#6F4E37]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Request list */}

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-6 sm:px-5">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  size={19}
                  className="shrink-0"
                />

                <span>{error}</span>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="flex flex-col items-center gap-3 py-16 text-[#6F4E37]">
              <Loader2
                size={32}
                className="animate-spin"
              />

              <p className="text-sm">
                Loading service requests...
              </p>
            </div>
          ) : visibleRequests.length === 0 ? (
            <div className="rounded-3xl bg-[#FFFCF8] p-10 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#9CAF88]/20 text-[#527345]">
                {needsRefresh ? (
                  <AlertCircle size={37} />
                ) : (
                  <CheckCircle2 size={37} />
                )}
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                {needsRefresh
                  ? "Unable to verify requests"
                  : filter === "ALL"
                    ? "All caught up!"
                    : "No matching requests"}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#6F4E37]">
                {needsRefresh
                  ? "Refresh to check for customer requests."
                  : filter === "ALL"
                    ? "New customer requests will appear here."
                    : "There are no requests with this status."}
              </p>
            </div>
          ) : (
            visibleRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                busyId={busyId}
                disabled={actionsDisabled}
                onAccept={acceptRequest}
                onComplete={completeRequest}
              />
            ))
          )}
        </div>

        <footer className="shrink-0 border-t border-[#6F4E37]/10 bg-[#FFFCF8] p-4 text-center">
          <p className="text-xs text-[#6F4E37]">
            Brew & Bloom | Smart Table Assistance
          </p>
        </footer>
      </section>
    </div>
  );
}
