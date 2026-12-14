import { Link } from "react-router-dom";

import {
  CheckCircle2,
  CalendarDays,
  Clock3,
  UsersRound,
  Coffee,
  ArrowRight,
} from "lucide-react";

import ReservationStatusBadge from "./ReservationStatusBadge";

import {
  formatReservationDate,
  formatTimeRange,
} from "../../utils/reservationUtils";

export default function ReservationSuccess({
  reservation,
  message,
  onBookAnother,
}) {
  if (!reservation) return null;

  const confirmed =
    reservation.status === "CONFIRMED";

  return (
    <section className="min-h-[75vh] bg-linear-to-br from-cream via-soft-white to-[#E9D9C8] px-4 py-12 md:py-20">

      <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-coffee-light/30 bg-soft-white shadow-premium">

        <div className="relative isolate overflow-hidden bg-linear-to-br from-espresso to-coffee p-8 text-center text-cream">

          <Coffee
            size={180}
            strokeWidth={0.6}
            className="absolute -bottom-16 -right-10 -z-10 rotate-12 text-caramel/15"
          />

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-caramel/30 bg-caramel/15">
            <CheckCircle2
              size={42}
              className="text-caramel"
            />
          </div>

          <p className="mt-6 text-xs uppercase tracking-widest text-caramel">
            Thank you for choosing us
          </p>

          <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">
            {confirmed
              ? "Your table is reserved!"
              : "Reservation request received!"}
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-cream/80">
            {message ||
              (confirmed
                ? "We look forward to welcoming you to Brew & Bloom."
                : "Our team will review your request. Track your reservation status from your account.")}
          </p>

        </div>

        <div className="p-6 sm:p-8">

          <div className="rounded-2xl border border-coffee-light/25 bg-cream p-5">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-wider text-coffee">
                Reservation reference
              </p>

              <ReservationStatusBadge
                status={reservation.status}
              />
            </div>

            <p className="mt-3 break-all text-sm font-semibold text-espresso">
              {reservation.reservationReference}
            </p>

            <div className="my-5 border-t border-coffee-light/25" />

            <div className="space-y-4 text-sm text-coffee-dark">

              <div className="flex items-center gap-3">
                <CalendarDays
                  size={19}
                  className="shrink-0 text-coffee"
                />

                {formatReservationDate(
                  reservation.startAt
                )}
              </div>

              <div className="flex items-center gap-3">
                <Clock3
                  size={19}
                  className="shrink-0 text-coffee"
                />

                {formatTimeRange(
                  reservation.startAt,
                  reservation.endAt
                )}
              </div>

              <div className="flex items-center gap-3">
                <UsersRound
                  size={19}
                  className="shrink-0 text-coffee"
                />

                {reservation.guestCount}{" "}
                {reservation.guestCount === 1
                  ? "guest"
                  : "guests"}
              </div>

              {confirmed &&
                reservation.tableNumber && (
                  <div className="flex items-center gap-3">
                    <Coffee
                      size={19}
                      className="shrink-0 text-coffee"
                    />

                    Table {reservation.tableNumber}
                  </div>
                )}

            </div>

          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-muted">
            Your reservation is saved to your Brew & Bloom account.
            You can view its latest status anytime.
          </p>

          <Link
            to="/my-reservations"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-espresso px-5 py-4 text-sm font-semibold text-soft-white transition-colors hover:bg-coffee"
          >
            View My Reservations

            <ArrowRight size={18} />
          </Link>

          {onBookAnother && (
            <button
              type="button"
              onClick={onBookAnother}
              className="mt-3 w-full rounded-xl border border-coffee px-5 py-3.5 text-sm font-medium text-coffee transition-colors hover:bg-cream"
            >
              Book Another Table
            </button>
          )}

          <Link
            to="/"
            className="mt-5 block text-center text-xs font-medium text-muted hover:text-coffee"
          >
            Back to Home
          </Link>

        </div>

      </div>

    </section>
  );
}