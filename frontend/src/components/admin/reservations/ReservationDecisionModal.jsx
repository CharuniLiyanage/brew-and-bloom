import { useRef, useState } from "react";

import {
  CheckCircle2,
  XCircle,
  Ban,
  Loader2,
  AlertCircle,
  LogIn,
  UserX,
} from "lucide-react";

import AdminModal from "../AdminModal";

import {
  formatReservationDate,
  formatTimeRange,
} from "../../../utils/reservationUtils";

const ACTIONS = {
  confirm: {
    title: "Confirm Reservation",
    button: "Confirm Reservation",
    description:
      "Approve this booking and confirm the assigned table.",
    icon: CheckCircle2,
    color: "bg-success/10 text-success",
    danger: false,
    showNotes: true,
    showReason: false,
  },

  reject: {
    title: "Reject Reservation",
    button: "Reject Reservation",
    description:
      "Reject this pending reservation and release the reserved time slot.",
    icon: XCircle,
    color: "bg-danger/10 text-danger",
    danger: true,
    showNotes: true,
    showReason: true,
  },

  cancel: {
    title: "Cancel Reservation",
    button: "Cancel Reservation",
    description:
      "Cancel this booking and release the reserved time slot.",
    icon: Ban,
    color: "bg-danger/10 text-danger",
    danger: true,
    showNotes: true,
    showReason: true,
  },

  checkIn: {
    title: "Customer Check In",
    button: "Check In Customer",
    description:
      "Confirm that the customer has arrived at the cafe.",
    icon: LogIn,
    color: "bg-success/10 text-success",
    danger: false,
    showNotes: false,
    showReason: false,
  },

  noShow: {
    title: "Mark as No Show",
    button: "Mark as No Show",
    description:
      "Mark this reservation as absent after the allowed arrival period.",
    icon: UserX,
    color: "bg-danger/10 text-danger",
    danger: true,
    showNotes: false,
    showReason: false,
  },
};

export default function ReservationDecisionModal({
  reservation,
  action,
  onClose,
  onConfirm,
  busy = false,
  error = "",
}) {
  const [reason, setReason] = useState("");

  const [staffNotes, setStaffNotes] = useState(
    reservation?.staffNotes || ""
  );

  const submitRef = useRef(false);

  const config = ACTIONS[action];

  if (!reservation || !config) {
    return null;
  }

  const Icon = config.icon;

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy || submitRef.current) {
      return;
    }

    submitRef.current = true;

    try {
      if (action === "checkIn" || action === "noShow") {
        await onConfirm({});
      } else {
        await onConfirm({
          reason: config.showReason
            ? reason.trim() || null
            : null,

          staffNotes: staffNotes.trim() || null,
        });
      }
    } finally {
      submitRef.current = false;
    }
  }

  return (
    <AdminModal
      open
      title={config.title}
      description={config.description}
      size="md"
      busy={busy}
      onClose={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* Reservation Information */}

        <div className="flex items-start gap-4 rounded-2xl border border-border bg-cream/30 p-4">

          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${config.color}`}
          >
            <Icon size={24} />
          </div>

          <div className="min-w-0 flex-1">

            <p className="font-semibold text-espresso">
              {reservation.customerName}
            </p>

            <p className="mt-1 break-all text-xs text-muted">
              {reservation.reservationReference}
            </p>

            <p className="mt-3 text-xs text-coffee">
              {formatReservationDate(
                reservation.startAt
              )}
            </p>

            <p className="mt-1 text-xs text-muted">
              {formatTimeRange(
                reservation.startAt,
                reservation.endAt
              )}
            </p>

            <p className="mt-2 text-xs font-medium text-coffee">
              {reservation.guestCount} Guests
              {" · "}
              Table {reservation.tableNumber}
            </p>

          </div>
        </div>

        {/* Check In Information */}

        {action === "checkIn" && (
          <div className="flex items-start gap-3 rounded-xl border border-success/20 bg-success/5 p-4 text-xs leading-relaxed text-success">

            <LogIn
              size={19}
              className="shrink-0"
            />

            <div>
              <p className="font-semibold">
                Activate Table Session
              </p>

              <p className="mt-2">
                Checking in this customer will create
                an active table session for the
                assigned table.
              </p>

              <p className="mt-2">
                Verify that the customer has arrived
                and the assigned table is ready
                before continuing.
              </p>
            </div>

          </div>
        )}

        {/* No Show Information */}

        {action === "noShow" && (
          <div className="flex items-start gap-3 rounded-xl border border-warning/20 bg-warning/5 p-4 text-xs leading-relaxed text-warning">

            <AlertCircle
              size={19}
              className="shrink-0"
            />

            <div>
              <p className="font-semibold">
                Arrival Grace Period
              </p>

              <p className="mt-2">
                This action is only permitted after
                the configured arrival grace period
                has ended.
              </p>

              <p className="mt-2">
                The reserved time slot will be
                released once the reservation is
                marked as No Show.
              </p>
            </div>

          </div>
        )}

        {/* Rejection / Cancellation Reason */}

        {config.showReason && (
          <div>

            <label
              htmlFor="decision-reason"
              className="mb-2 block text-sm font-medium text-espresso"
            >
              {action === "reject"
                ? "Rejection Reason"
                : "Cancellation Reason"}

              <span className="ml-2 text-xs font-normal text-muted">
                Optional
              </span>
            </label>

            <textarea
              id="decision-reason"
              value={reason}
              maxLength={500}
              rows={4}
              disabled={busy}
              onChange={(event) =>
                setReason(event.target.value)
              }
              placeholder="Enter a reason..."
              className="input-field resize-y"
            />

            <p className="mt-1 text-right text-[10px] text-muted">
              {reason.length}/500
            </p>

          </div>
        )}

        {/* Internal Staff Notes */}

        {config.showNotes && (
          <div>

            <label
              htmlFor="decision-notes"
              className="mb-2 block text-sm font-medium text-espresso"
            >
              Internal Staff Notes

              <span className="ml-2 text-xs font-normal text-muted">
                Optional
              </span>
            </label>

            <textarea
              id="decision-notes"
              value={staffNotes}
              maxLength={1000}
              rows={4}
              disabled={busy}
              onChange={(event) =>
                setStaffNotes(event.target.value)
              }
              placeholder="Add internal notes for staff..."
              className="input-field resize-y"
            />

            <div className="mt-1 flex justify-between gap-3 text-[10px] text-muted">

              <span>
                Not visible to customers.
              </span>

              <span>
                {staffNotes.length}/1000
              </span>

            </div>

          </div>
        )}

        {/* Warning */}

        {config.danger && (
          <div className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger/5 p-4 text-xs leading-relaxed text-danger">

            <AlertCircle
              size={18}
              className="shrink-0"
            />

            <p>
              This action will end the reservation
              and cannot be undone from this page.
            </p>

          </div>
        )}

        {/* Error Message */}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger/5 p-4 text-xs text-danger"
          >

            <AlertCircle
              size={18}
              className="shrink-0"
            />

            <p>{error}</p>

          </div>
        )}

        {/* Modal Actions */}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="btn-secondary"
          >
            Go Back
          </button>

          <button
            type="submit"
            disabled={busy}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold text-white transition disabled:opacity-50 ${
              config.danger
                ? "bg-danger hover:bg-danger/90"
                : action === "checkIn"
                  ? "bg-success hover:bg-success/90"
                  : "bg-coffee hover:bg-espresso"
            }`}
          >

            {busy ? (
              <Loader2
                size={17}
                className="animate-spin"
              />
            ) : (
              <Icon size={17} />
            )}

            {busy
              ? "Processing..."
              : config.button}

          </button>

        </div>

      </form>
    </AdminModal>
  );
}