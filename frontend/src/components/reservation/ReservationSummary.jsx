import {
  CalendarDays,
  Clock3,
  UsersRound,
  Timer,
  Coffee,
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
  Info,
} from "lucide-react";

import {
  formatReservationDate,
  formatTimeSlot,
} from "../../utils/reservationUtils";

function SummaryItem({
  icon: Icon,
  label,
  value,
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coffee/10 text-coffee">
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-muted">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-espresso">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function ReservationSummary({
  date,
  guestCount,
  selectedSlot,
  settings,
  submitting = false,
  canSubmit = false,
  formId = "reservation-form",
}) {
  const duration =
    settings?.reservationDurationMinutes;

  return (
    <aside className="overflow-hidden rounded-3xl border border-coffee-light/30 bg-soft-white shadow-card lg:sticky lg:top-28">
      <div className="relative isolate overflow-hidden bg-linear-to-br from-espresso via-coffee-dark to-coffee p-6 text-cream">

        <Coffee
          size={155}
          strokeWidth={0.7}
          className="absolute -bottom-10 -right-8 -z-10 rotate-12 text-caramel/20"
        />

        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-caramel">
          Your coffee moment
        </p>

        <h2 className="mt-3 text-2xl font-semibold">
          Your Reservation
        </h2>

        <p className="mt-2 text-xs leading-relaxed text-cream/80">
          A little happiness awaits you.
        </p>
      </div>

      <div className="space-y-5 p-6">

        <SummaryItem
          icon={CalendarDays}
          label="Reservation date"
          value={
            date
              ? formatReservationDate(date)
              : "Select a date"
          }
        />

        <SummaryItem
          icon={UsersRound}
          label="Number of guests"
          value={
            guestCount
              ? `${guestCount} ${
                  Number(guestCount) === 1
                    ? "guest"
                    : "guests"
                }`
              : "Select guests"
          }
        />

        <SummaryItem
          icon={Clock3}
          label="Reservation time"
          value={
            selectedSlot
              ? `${formatTimeSlot(
                  selectedSlot.startTime
                )} – ${formatTimeSlot(
                  selectedSlot.endTime
                )}`
              : "Select a time"
          }
        />

        <SummaryItem
          icon={Timer}
          label="Table duration"
          value={
            duration
              ? `${duration} minutes`
              : "Not available"
          }
        />

        <div className="border-t border-border pt-5">

          <div className="flex items-start gap-2 rounded-xl bg-cream p-3 text-xs leading-relaxed text-coffee">
            <Info
              size={17}
              className="mt-0.5 shrink-0"
            />

            <p>
              {settings?.autoConfirm
                ? "Your reservation will be confirmed automatically if a suitable table is available."
                : "Your reservation request will be reviewed by our team. You can track its status in My Reservations."}
            </p>
          </div>

          <button
            type="submit"
            form={formId}
            disabled={!canSubmit || submitting}
            className="group mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-espresso px-5 py-4 text-sm font-semibold text-soft-white transition-all hover:bg-coffee disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />
                Reserving your table...
              </>
            ) : (
              <>
                {settings?.autoConfirm
                  ? "Reserve My Table"
                  : "Request Reservation"}

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </>
            )}
          </button>

          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted">
            <ShieldCheck
              size={15}
              className="text-coffee"
            />

            No advance payment required
          </div>

        </div>
      </div>
    </aside>
  );
}