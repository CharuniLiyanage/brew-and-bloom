import { useEffect, useRef, useState } from "react";

import {
  X,
  AlertTriangle,
  LoaderCircle,
  CalendarDays,
  Clock3,
} from "lucide-react";

import {
  formatReservationDate,
  formatTimeRange,
} from "../../utils/reservationUtils";

export default function CancelReservationModal({
  reservation,
  onClose,
  onConfirm,
  submitting = false,
  error = "",
}) {
  const [reason, setReason] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  if (!reservation) return null;

  const handleSubmit = (event) => {
    event.preventDefault();

    if (submitting) return;

    onConfirm(reason.trim());
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cancel-reservation-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!submitting) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border border-border bg-soft-white p-0 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >

      <form
        onSubmit={handleSubmit}
        className="relative p-6 sm:p-8"
      >

        <button
          type="button"
          aria-label="Close cancellation dialog"
          onClick={onClose}
          disabled={submitting}
          className="absolute right-4 top-4 rounded-full p-2 text-muted transition-colors hover:bg-cream disabled:opacity-50"
        >
          <X size={20} />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertTriangle size={30} />
        </div>

        <h2
          id="cancel-reservation-title"
          className="mt-5 text-center text-xl font-semibold text-espresso"
        >
          Cancel Reservation?
        </h2>

        <p className="mt-3 text-center text-sm leading-relaxed text-muted">
          Are you sure you want to cancel your table
          reservation? This action cannot be undone.
        </p>

        {/* RESERVATION DETAILS */}

        <div className="mt-5 space-y-3 rounded-2xl border border-border bg-cream/60 p-4">

          <p className="break-all text-xs font-semibold text-espresso">
            {reservation.reservationReference}
          </p>

          <div className="flex items-center gap-2 text-xs text-coffee">
            <CalendarDays size={16} />

            {formatReservationDate(
              reservation.startAt
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-coffee">
            <Clock3 size={16} />

            {formatTimeRange(
              reservation.startAt,
              reservation.endAt
            )}
          </div>

        </div>

        {/* CANCELLATION REASON */}

        <div className="mt-5">

          <label
            htmlFor="cancellation-reason"
            className="text-sm font-medium text-espresso"
          >
            Reason for cancellation

            <span className="ml-1 text-xs font-normal text-muted">
              (Optional)
            </span>
          </label>

          <textarea
            id="cancellation-reason"
            value={reason}
            onChange={(event) =>
              setReason(event.target.value)
            }
            placeholder="Let us know why you're cancelling..."
            rows={3}
            maxLength={500}
            disabled={submitting}
            className="input-field mt-2 w-full resize-y"
          />

          <p className="mt-1 text-right text-[11px] text-muted">
            {reason.length}/500
          </p>

        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-danger/20 bg-danger/5 p-3 text-xs text-danger"
          >
            {error}
          </div>
        )}

        {/* ACTION BUTTONS */}

        <div className="mt-6 grid grid-cols-2 gap-3">

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-border px-3 py-3 text-xs font-medium text-coffee transition-colors hover:bg-cream disabled:opacity-50"
          >
            Keep Reservation
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-2 rounded-xl bg-danger px-3 py-3 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
                Cancelling...
              </>
            ) : (
              "Yes, Cancel"
            )}
          </button>

        </div>

      </form>

    </dialog>
  );
}