import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Clock3,
  Users,
  Armchair,
  FileText,
  ClipboardList,
  Hash,
  CheckCircle2,
  LogIn,
} from "lucide-react";

import AdminModal from "../AdminModal";

import ReservationStatusBadge from "../../reservation/ReservationStatusBadge";

import {
  formatReservationDate,
  formatReservationTime,
  formatTimeRange,
} from "../../../utils/reservationUtils";

function DetailItem({
  icon: Icon,
  label,
  value,
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border bg-cream/30 p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream text-coffee">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-muted">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-espresso">
          {value ?? "—"}
        </p>
      </div>
    </div>
  );
}

function formatDateTime(value) {
  if (!value) return "—";

  return `${formatReservationDate(value)} · ${formatReservationTime(value)}`;
}

export default function ReservationDetailsModal({
  reservation,
  onClose,
}) {
  if (!reservation) return null;

  return (
    <AdminModal
      open
      title="Reservation Details"
      description="Customer information and booking details."
      size="lg"
      onClose={onClose}
    >
      <div className="space-y-6">

        {/* Reservation Header */}

        <div className="rounded-2xl bg-espresso p-5 text-soft-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-caramel">
                Reservation Reference
              </p>

              <p className="mt-2 break-all text-base font-semibold">
                {reservation.reservationReference}
              </p>
            </div>

            <ReservationStatusBadge
              status={reservation.status}
            />
          </div>
        </div>

        {/* Customer Information */}

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-espresso">
            Customer Information
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <DetailItem
              icon={UserRound}
              label="Customer Name"
              value={reservation.customerName}
            />

            <DetailItem
              icon={Mail}
              label="Email Address"
              value={reservation.customerEmail}
            />

            <DetailItem
              icon={Phone}
              label="Phone Number"
              value={reservation.customerPhone}
            />

            <DetailItem
              icon={Users}
              label="Number of Guests"
              value={reservation.guestCount}
            />
          </div>
        </section>

        {/* Booking Information */}

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-espresso">
            Booking Information
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">

            <DetailItem
              icon={CalendarDays}
              label="Reservation Date"
              value={formatReservationDate(
                reservation.startAt
              )}
            />

            <DetailItem
              icon={Clock3}
              label="Reserved Time"
              value={formatTimeRange(
                reservation.startAt,
                reservation.endAt
              )}
            />

            <DetailItem
              icon={Armchair}
              label="Assigned Table"
              value={reservation.tableNumber}
            />

            <DetailItem
              icon={Users}
              label="Table Capacity"
              value={`${reservation.tableCapacity} seats`}
            />

          </div>
        </section>

        {/* Special Requests */}

        <section className="space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-espresso">
            <FileText
              size={17}
              className="text-coffee"
            />

            Customer Special Requests
          </h3>

          <div className="whitespace-pre-wrap break-words rounded-xl border border-border bg-cream/30 p-4 text-sm leading-relaxed text-muted">
            {reservation.specialRequests ||
              "No special requests provided."}
          </div>
        </section>

        {/* Internal Staff Notes */}

        <section className="space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-espresso">
            <ClipboardList
              size={17}
              className="text-coffee"
            />

            Internal Staff Notes
          </h3>

          <div className="whitespace-pre-wrap break-words rounded-xl border border-border bg-cream/30 p-4 text-sm leading-relaxed text-muted">
            {reservation.staffNotes ||
              "No staff notes available."}
          </div>

          <p className="text-[11px] text-muted">
            Internal staff notes are not visible to customers.
          </p>
        </section>

        {/* Reservation Timeline */}

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-espresso">
            Reservation Timeline
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">

            <DetailItem
              icon={Clock3}
              label="Created At"
              value={formatDateTime(
                reservation.createdAt
              )}
            />

            {reservation.status === "PENDING" && (
              <DetailItem
                icon={Clock3}
                label="Pending Request Expires"
                value={formatDateTime(
                  reservation.expiresAt
                )}
              />
            )}

            {reservation.confirmedAt && (
              <>
                <DetailItem
                  icon={CheckCircle2}
                  label="Confirmed At"
                  value={formatDateTime(
                    reservation.confirmedAt
                  )}
                />

                <DetailItem
                  icon={UserRound}
                  label="Confirmed By"
                  value={
                    reservation.confirmedByName ||
                    "Automatic confirmation"
                  }
                />
              </>
            )}

            {reservation.checkedInAt && (
              <>
                <DetailItem
                  icon={LogIn}
                  label="Checked In At"
                  value={formatDateTime(
                    reservation.checkedInAt
                  )}
                />

                <DetailItem
                  icon={UserRound}
                  label="Checked In By"
                  value={reservation.checkedInByName}
                />
              </>
            )}

            {reservation.completedAt && (
              <DetailItem
                icon={CheckCircle2}
                label="Completed At"
                value={formatDateTime(
                  reservation.completedAt
                )}
              />
            )}

            {reservation.cancelledAt && (
              <DetailItem
                icon={Clock3}
                label="Cancelled At"
                value={formatDateTime(
                  reservation.cancelledAt
                )}
              />
            )}

            {reservation.tableSessionId && (
              <DetailItem
                icon={Hash}
                label="Linked Table Session"
                value={reservation.tableSessionId}
              />
            )}

          </div>
        </section>

        {/* Cancellation or Rejection Reason */}

        {reservation.cancellationReason && (
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-danger">
              Cancellation / Rejection Reason
            </h3>

            <div className="whitespace-pre-wrap break-words rounded-xl border border-danger/20 bg-danger/5 p-4 text-sm text-danger">
              {reservation.cancellationReason}
            </div>
          </section>
        )}

        {/* Footer */}

        <div className="flex justify-end border-t border-border pt-5">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
          >
            Close
          </button>
        </div>

      </div>
    </AdminModal>
  );
}