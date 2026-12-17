import {
  Clock3,
  LoaderCircle,
  CalendarX,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  formatTimeSlot,
} from "../../utils/reservationUtils";

export default function ReservationTimeSlots({
  slots = [],
  selectedTime = "",
  onSelect,
  loading = false,
  disabled = false,
  error = "",
  message = "",
  onRetry,
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Clock3 size={19} className="text-coffee" />

        <h3 className="text-sm font-semibold text-espresso">
          Select your preferred time
        </h3>
      </div>

      {loading ? (
        <div
          role="status"
          className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-soft-white p-5 text-center"
        >
          <LoaderCircle
            size={25}
            className="animate-spin text-coffee"
          />

          <p className="text-sm text-muted">
            Checking table availability...
          </p>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-danger/20 bg-danger/5 p-5 text-center"
        >
          <AlertCircle
            size={25}
            className="mx-auto text-danger"
          />

          <p className="mt-3 text-sm text-danger">
            {error}
          </p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={disabled}
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-coffee hover:underline disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          )}
        </div>
      ) : slots.length === 0 ? (
        <div className="rounded-2xl border border-border bg-soft-white p-6 text-center">
          <CalendarX
            size={28}
            className="mx-auto text-coffee"
          />

          <p className="mt-3 text-sm font-medium text-espresso">
            No time slots to display
          </p>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            {message ||
              "Select a reservation date and number of guests to check availability."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
            {slots.map((slot) => {
              const selected =
                slot.startTime === selectedTime &&
                slot.available;

              return (
                <button
                  key={slot.startTime}
                  type="button"
                  disabled={
                    disabled || !slot.available
                  }
                  aria-pressed={selected}
                  aria-label={`${formatTimeSlot(
                    slot.startTime
                  )}, ${
                    slot.available
                      ? "available"
                      : "unavailable"
                  }`}
                  onClick={() =>
                    onSelect(slot.startTime)
                  }
                  className={`rounded-xl border px-3 py-3.5 text-xs font-medium transition-all duration-200 ${
                    !slot.available
                      ? "cursor-not-allowed border-border bg-gray-100 text-gray-400 line-through"
                      : selected
                      ? "border-coffee bg-coffee text-soft-white shadow-soft"
                      : "border-coffee-light/30 bg-soft-white text-coffee hover:border-coffee hover:bg-cream"
                  }`}
                >
                  {formatTimeSlot(slot.startTime)}
                </button>
              );
            })}
          </div>

          {!slots.some((slot) => slot.available) && (
            <p className="text-xs text-muted">
              {message ||
                "No tables are available. Please choose another date or guest count."}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-coffee-light bg-soft-white" />
              Available
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-coffee" />
              Selected
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-gray-200" />
              Unavailable
            </span>
          </div>
        </>
      )}

      <p className="text-[11px] text-muted">
        All times are displayed in Sri Lanka time.
      </p>
    </div>
  );
}