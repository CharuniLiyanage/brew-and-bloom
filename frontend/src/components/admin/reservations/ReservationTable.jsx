import {
  Eye,
  CheckCircle2,
  XCircle,
  Ban,
  ArrowLeftRight,
  CalendarDays,
  Users,
  LogIn,
  UserX,
} from "lucide-react";

import {
  ActionButton,
  LoadingState,
  EmptyState,
} from "../AdminManagementUI";

import ReservationStatusBadge from "../../reservation/ReservationStatusBadge";

import {
  formatReservationDate,
  formatTimeRange,
} from "../../../utils/reservationUtils";

export default function ReservationTable({
  reservations = [],
  loading = false,
  disabled = false,
  onView,
  onDecision,
  onReassign,
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-soft-white shadow-soft">

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <h2 className="text-base font-semibold text-espresso">
            Customer Reservations
          </h2>

          <p className="mt-1 text-xs text-muted">
            View and manage customer table bookings.
          </p>
        </div>

        {!loading && (
          <span className="rounded-full bg-cream px-4 py-2 text-xs font-medium text-coffee">
            {reservations.length} Reservations
          </span>
        )}
      </div>

      {loading ? (
        <LoadingState />
      ) : reservations.length === 0 ? (
        <EmptyState
          title="No reservations found"
          description="Customer reservations will appear here. Try changing your filters."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">

            <thead className="border-b border-border bg-cream/60">
              <tr>
                {[
                  "Reservation",
                  "Customer",
                  "Date & Time",
                  "Guests",
                  "Table",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-muted"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-border/70">

              {reservations.map((reservation) => {
                const now = Date.now();

                const pending =
                  reservation.status === "PENDING";

                const confirmed =
                  reservation.status === "CONFIRMED";

                const startTime =
                  new Date(reservation.startAt).getTime();

                const endTime =
                  new Date(reservation.endAt).getTime();

                const future = startTime > now;

                const unexpired =
                  new Date(reservation.expiresAt).getTime() > now;

                const actionable =
                  future &&
                  (confirmed || (pending && unexpired));

                const canCheckIn =
                  confirmed &&
                  now >= startTime &&
                  now < endTime;

                const canMarkNoShow =
                  confirmed &&
                  now >= startTime;

                return (
                  <tr
                    key={reservation.id}
                    className="transition-colors hover:bg-cream/30"
                  >

                    <td className="px-5 py-5">
                      <p className="max-w-[170px] break-all text-xs font-semibold text-coffee">
                        {reservation.reservationReference}
                      </p>

                      <p className="mt-2 text-[10px] text-muted">
                        Booked{" "}
                        {formatReservationDate(
                          reservation.createdAt
                        )}
                      </p>
                    </td>

                    <td className="px-5 py-5">
                      <p className="font-medium text-espresso">
                        {reservation.customerName}
                      </p>

                      <p className="mt-1 break-all text-xs text-muted">
                        {reservation.customerEmail}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        {reservation.customerPhone}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-5">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={15}
                          className="text-coffee"
                        />

                        <span className="text-xs font-medium text-espresso">
                          {formatReservationDate(
                            reservation.startAt
                          )}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-muted">
                        {formatTimeRange(
                          reservation.startAt,
                          reservation.endAt
                        )}
                      </p>
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2 text-coffee">
                        <Users size={16} />

                        <span className="font-medium">
                          {reservation.guestCount}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-5">
                      <span className="inline-flex whitespace-nowrap rounded-lg bg-cream px-3 py-2 text-xs font-semibold text-coffee">
                        {reservation.tableNumber || "—"}
                      </span>

                      <p className="mt-2 text-[10px] text-muted">
                        {reservation.tableCapacity} seats
                      </p>
                    </td>

                    <td className="px-5 py-5">
                      <ReservationStatusBadge
                        status={reservation.status}
                      />
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex min-w-[200px] flex-wrap gap-2">

                        <ActionButton
                          icon={Eye}
                          disabled={disabled}
                          onClick={() => onView(reservation)}
                        >
                          View
                        </ActionButton>

                        {pending && actionable && (
                          <>
                            <ActionButton
                              icon={CheckCircle2}
                              disabled={disabled}
                              onClick={() =>
                                onDecision(
                                  reservation,
                                  "confirm"
                                )
                              }
                            >
                              Confirm
                            </ActionButton>

                            <ActionButton
                              icon={XCircle}
                              danger
                              disabled={disabled}
                              onClick={() =>
                                onDecision(
                                  reservation,
                                  "reject"
                                )
                              }
                            >
                              Reject
                            </ActionButton>
                          </>
                        )}

                        {actionable && (
                          <>
                            <ActionButton
                              icon={ArrowLeftRight}
                              disabled={disabled}
                              onClick={() =>
                                onReassign(reservation)
                              }
                            >
                              Reassign
                            </ActionButton>

                            <ActionButton
                              icon={Ban}
                              danger
                              disabled={disabled}
                              onClick={() =>
                                onDecision(
                                  reservation,
                                  "cancel"
                                )
                              }
                            >
                              Cancel
                            </ActionButton>
                          </>
                        )}

                        {canCheckIn && (
                          <ActionButton
                            icon={LogIn}
                            disabled={disabled}
                            onClick={() =>
                              onDecision(
                                reservation,
                                "checkIn"
                              )
                            }
                          >
                            Check In
                          </ActionButton>
                        )}

                        {canMarkNoShow && (
                          <ActionButton
                            icon={UserX}
                            danger
                            disabled={disabled}
                            onClick={() =>
                              onDecision(
                                reservation,
                                "noShow"
                              )
                            }
                          >
                            No Show
                          </ActionButton>
                        )}

                      </div>
                    </td>

                  </tr>
                );
              })}

            </tbody>
          </table>
        </div>
      )}

    </section>
  );
}