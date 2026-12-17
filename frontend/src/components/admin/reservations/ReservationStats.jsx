import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  LogIn,
  CircleCheck,
  Users,
  Ban,
  XCircle,
  UserX,
  TimerOff,
} from "lucide-react";

import AdminStatCard from "../AdminStatCard";

export default function ReservationStats({
  summary,
  loading = false,
}) {
  const cards = [
    {
      title: "Total Reservations",
      value: summary?.totalReservations,
      icon: CalendarDays,
      variant: "coffee",
      description: "All bookings in selected period",
    },
    {
      title: "Pending",
      value: summary?.pendingReservations,
      icon: Clock3,
      variant: "amber",
      description: "Awaiting confirmation",
    },
    {
      title: "Confirmed",
      value: summary?.confirmedReservations,
      icon: CheckCircle2,
      variant: "sage",
      description: "Approved reservations",
    },
    {
      title: "Checked In",
      value: summary?.checkedInReservations,
      icon: LogIn,
      variant: "caramel",
      description: "Customers currently checked in",
    },
    {
      title: "Completed",
      value: summary?.completedReservations,
      icon: CircleCheck,
      variant: "sage",
      description: "Completed reservations",
    },
    {
      title: "Cancelled",
      value: summary?.cancelledReservations,
      icon: Ban,
      variant: "danger",
      description: "Cancelled bookings",
    },
    {
      title: "Rejected",
      value: summary?.rejectedReservations,
      icon: XCircle,
      variant: "danger",
      description: "Rejected requests",
    },
    {
      title: "No Show",
      value: summary?.noShowReservations,
      icon: UserX,
      variant: "amber",
      description: "Customers who did not arrive",
    },
    {
      title: "Expired",
      value: summary?.expiredReservations,
      icon: TimerOff,
      variant: "amber",
      description: "Expired pending requests",
    },
    {
      title: "Expected Guests",
      value: summary?.totalExpectedGuests,
      icon: Users,
      variant: "coffee",
      description: "Confirmed and checked-in guests",
    },
  ];

  return (
    <section
      aria-label="Reservation statistics"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="text-base font-semibold text-espresso">
            Reservation Overview
          </h2>

          <p className="mt-1 text-xs text-muted">
            {summary
              ? summary.date
                ? "Daily booking statistics"
                : "All-time booking statistics"
              : "Reservation statistics"}
          </p>
        </div>

        {summary && (
          <span className="rounded-full bg-cream px-4 py-2 text-xs font-medium text-coffee">
            {summary.date || "All Reservations"}
          </span>
        )}

      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5">

        {cards.map((card) => (
          <AdminStatCard
            key={card.title}
            {...card}
            loading={loading}
          />
        ))}

      </div>
    </section>
  );
}