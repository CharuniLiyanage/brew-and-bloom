import {
  CalendarDays,
  Clock3,
  UsersRound,
  Coffee,
  MessageSquare,
  XCircle,
  UserRound,
  Hash,
} from "lucide-react";

import ReservationStatusBadge from "./ReservationStatusBadge";

import {
  formatReservationDate,
  formatTimeRange,
  formatReservationTime,
} from "../../utils/reservationUtils";

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-coffee">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-muted">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-espresso">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

export default function ReservationCard({
  reservation,
  onCancel,
}) {
  const showTable = [
    "CONFIRMED",
    "CHECKED_IN",
    "COMPLETED",
  ].includes(reservation.status);

  const canCancel =
    reservation.cancellable &&
    ["PENDING", "CONFIRMED"].includes(
      reservation.status
    ) &&
    new Date(reservation.startAt).getTime() >
      Date.now();

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-soft-white shadow-sm transition-shadow hover:shadow-md">

      {/* HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border bg-cream/50 p-5 sm:p-6">

        <div className="min-w-0">

          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-coffee">
            <Hash size={13} />
            Reservation reference
          </p>

          <p className="mt-2 break-all text-xs font-semibold text-espresso sm:text-sm">
            {reservation.reservationReference}
          </p>

        </div>

        <ReservationStatusBadge
          status={reservation.status}
        />

      </div>

      {/* DETAILS */}

      <div className="p-5 sm:p-6">

        <div className="grid gap-5 sm:grid-cols-2">

          <DetailItem
            icon={CalendarDays}
            label="Reservation date"
            value={formatReservationDate(
              reservation.startAt
            )}
          />

          <DetailItem
            icon={Clock3}
            label="Reservation time"
            value={formatTimeRange(
              reservation.startAt,
              reservation.endAt
            )}
          />

          <DetailItem
            icon={UsersRound}
            label="Number of guests"
            value={`${reservation.guestCount} ${
              reservation.guestCount === 1
                ? "guest"
                : "guests"
            }`}
          />

          <DetailItem
            icon={UserRound}
            label="Reserved by"
            value={reservation.customerName}
          />

          {showTable && reservation.tableNumber && (
            <DetailItem
              icon={Coffee}
              label="Assigned table"
              value={reservation.tableNumber}
            />
          )}

        </div>

        {/* SPECIAL REQUESTS */}

        {reservation.specialRequests && (
          <div className="mt-5 rounded-xl bg-cream/70 p-4">

            <div className="flex items-center gap-2 text-xs font-medium text-coffee">
              <MessageSquare size={15} />
              Special requests
            </div>

            <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-muted">
              {reservation.specialRequests}
            </p>

          </div>
        )}

        {/* STATUS INFORMATION */}

        {reservation.status === "PENDING" && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">

            <p className="text-xs font-medium text-amber-800">
              Awaiting confirmation
            </p>

            <p className="mt-1 text-xs leading-relaxed text-amber-700">
              Our team is reviewing your reservation request.
              Your table is not confirmed yet.
            </p>

            {reservation.expiresAt && (
              <p className="mt-2 text-[11px] text-amber-700">
                Request expires:{" "}
                {formatReservationDate(
                  reservation.expiresAt
                )}{" "}
                at{" "}
                {formatReservationTime(
                  reservation.expiresAt
                )}
              </p>
            )}

          </div>
        )}

        {reservation.status === "CONFIRMED" && (
          <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">

            <p className="text-xs font-medium text-green-800">
              Your table is confirmed!
            </p>

            <p className="mt-1 text-xs leading-relaxed text-green-700">
              Please arrive on time and show your
              reservation reference to our staff.
            </p>

          </div>
        )}

        {reservation.status === "CHECKED_IN" && (
          <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-blue-700">
            Welcome to Brew & Bloom. Enjoy your visit!
          </div>
        )}

        {reservation.status === "COMPLETED" && (
          <div className="mt-5 rounded-xl bg-cream p-4 text-xs text-coffee">
            Thank you for visiting Brew & Bloom.
            We hope to see you again!
          </div>
        )}

        {/* FOOTER */}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">

          <p className="text-[11px] text-muted">
            Booked on{" "}
            {formatReservationDate(
              reservation.createdAt
            )}
          </p>

          {canCancel && (
            <button
              type="button"
              onClick={() => onCancel(reservation)}
              className="inline-flex items-center gap-2 rounded-lg border border-danger/25 px-4 py-2.5 text-xs font-medium text-danger transition-colors hover:bg-danger/5"
            >
              <XCircle size={16} />
              Cancel Reservation
            </button>
          )}

        </div>

      </div>

    </article>
  );
}