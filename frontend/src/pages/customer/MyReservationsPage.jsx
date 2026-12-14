import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  CalendarDays,
  CalendarCheck,
  CalendarPlus,
  History,
  Coffee,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import reservationService from "../../services/reservationService";

import ReservationCard from "../../components/reservation/ReservationCard";

import CancelReservationModal from "../../components/reservation/CancelReservationModal";

import {
  getReservationError,
} from "../../utils/reservationUtils";

const ACTIVE_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "CHECKED_IN",
];

const TABS = [
  {
    id: "upcoming",
    label: "Upcoming",
    icon: CalendarCheck,
  },
  {
    id: "history",
    label: "History",
    icon: History,
  },
  {
    id: "all",
    label: "All Reservations",
    icon: CalendarDays,
  },
];

export default function MyReservationsPage() {
  const [reservations, setReservations] =
    useState([]);

  const [activeTab, setActiveTab] =
    useState("upcoming");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [selectedReservation, setSelectedReservation] =
    useState(null);

  const [cancelling, setCancelling] =
    useState(false);

  const [cancelError, setCancelError] =
    useState("");

  const cancellingRef = useRef(false);

  // ==========================================
  // LOAD CUSTOMER RESERVATIONS
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    const loadReservations = async () => {
      setLoading(true);
      setError("");

      try {
        const data =
          await reservationService.getMyReservations(
            controller.signal
          );

        if (controller.signal.aborted) return;

        setReservations(
          Array.isArray(data) ? data : []
        );
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          getReservationError(
            error,
            "Unable to load your reservations."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadReservations();

    return () => controller.abort();
  }, [refreshKey]);

  // ==========================================
  // SUCCESS MESSAGE
  // ==========================================

  useEffect(() => {
    if (!successMessage) return;

    const timeout = setTimeout(() => {
      setSuccessMessage("");
    }, 6000);

    return () => clearTimeout(timeout);
  }, [successMessage]);

  // ==========================================
  // FILTER RESERVATIONS
  // ==========================================

  const upcomingReservations = reservations
    .filter((reservation) =>
      ACTIVE_STATUSES.includes(
        reservation.status
      )
    )
    .sort(
      (a, b) =>
        new Date(a.startAt).getTime() -
        new Date(b.startAt).getTime()
    );

  const historicalReservations = reservations
    .filter(
      (reservation) =>
        !ACTIVE_STATUSES.includes(
          reservation.status
        )
    )
    .sort(
      (a, b) =>
        new Date(b.startAt).getTime() -
        new Date(a.startAt).getTime()
    );

  const allReservations = [
    ...reservations,
  ].sort(
    (a, b) =>
      new Date(b.startAt).getTime() -
      new Date(a.startAt).getTime()
  );

  const displayedReservations =
    activeTab === "upcoming"
      ? upcomingReservations
      : activeTab === "history"
      ? historicalReservations
      : allReservations;

  const tabCounts = {
    upcoming: upcomingReservations.length,
    history: historicalReservations.length,
    all: reservations.length,
  };

  const confirmedCount = reservations.filter(
    (reservation) =>
      reservation.status === "CONFIRMED"
  ).length;

  const pendingCount = reservations.filter(
    (reservation) =>
      reservation.status === "PENDING"
  ).length;

  const completedCount = reservations.filter(
    (reservation) =>
      reservation.status === "COMPLETED"
  ).length;

  // ==========================================
  // REFRESH
  // ==========================================

  const handleRefresh = () => {
    if (cancellingRef.current) return;

    setRefreshKey(
      (current) => current + 1
    );
  };

  // ==========================================
  // OPEN CANCELLATION MODAL
  // ==========================================

  const handleOpenCancel = (reservation) => {
    setCancelError("");
    setSelectedReservation(reservation);
  };

  const handleCloseCancel = () => {
    if (cancellingRef.current) return;

    setSelectedReservation(null);
    setCancelError("");
  };

  // ==========================================
  // CANCEL RESERVATION
  // ==========================================

  const handleCancelReservation = async (reason) => {
    if (
      !selectedReservation ||
      cancellingRef.current
    ) {
      return;
    }

    cancellingRef.current = true;
    setCancelling(true);
    setCancelError("");

    try {
      const updatedReservation =
        await reservationService.cancelMyReservation(
          selectedReservation.id,
          reason
        );

      setReservations((current) =>
        current.map((reservation) =>
          reservation.id ===
          updatedReservation.id
            ? updatedReservation
            : reservation
        )
      );

      setSelectedReservation(null);

      setSuccessMessage(
        "Your reservation has been cancelled successfully."
      );

      setRefreshKey(
        (current) => current + 1
      );
    } catch (error) {
      setCancelError(
        getReservationError(
          error,
          "Unable to cancel your reservation."
        )
      );
    } finally {
      cancellingRef.current = false;
      setCancelling(false);
    }
  };

  // ==========================================
  // SUMMARY CARDS
  // ==========================================

  const summaryCards = [
    {
      label: "Awaiting Confirmation",
      value: pendingCount,
      icon: CalendarDays,
      style: "bg-amber-50 text-amber-700",
    },
    {
      label: "Confirmed",
      value: confirmedCount,
      icon: CalendarCheck,
      style: "bg-green-50 text-green-700",
    },
    {
      label: "Completed Visits",
      value: completedCount,
      icon: Coffee,
      style: "bg-cream text-coffee",
    },
  ];

  return (
    <div className="min-h-screen bg-cream">

      {/* HERO */}

      <section className="relative isolate overflow-hidden bg-linear-to-br from-espresso via-coffee-dark to-coffee">

        <Coffee
          size={320}
          strokeWidth={0.5}
          className="absolute -bottom-24 -right-16 -z-10 rotate-12 text-caramel/10"
        />

        <div className="section-container py-12 md:py-16">

          <Link
            to="/profile"
            className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-cream/80 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to My Profile
          </Link>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>

              <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-caramel">
                <CalendarCheck size={18} />
                Your coffee moments
              </p>

              <h1 className="mt-4 text-3xl font-semibold text-soft-white sm:text-4xl md:text-5xl">
                My Reservations
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/80">
                Keep track of your upcoming visits,
                manage your reservations and revisit
                your favourite coffee moments.
              </p>

            </div>

            <Link
              to="/reservations"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-caramel px-5 py-3.5 text-sm font-semibold text-espresso transition-colors hover:bg-cream"
            >
              <CalendarPlus size={19} />
              Book a Table
            </Link>

          </div>

        </div>

      </section>

      {/* MAIN CONTENT */}

      <section className="section-container py-8 md:py-12">

        {/* SUMMARY */}

        <div className="grid gap-4 sm:grid-cols-3">

          {summaryCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-4 rounded-2xl border border-border bg-soft-white p-5"
              >

                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.style}`}
                >
                  <Icon size={23} />
                </div>

                <div>

                  <p className="text-2xl font-semibold text-espresso">
                    {loading || error
                      ? "—"
                      : item.value}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {item.label}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <div
            role="status"
            className="mt-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            <CheckCircle2
              size={20}
              className="shrink-0"
            />

            {successMessage}
          </div>
        )}

        {/* TABS AND REFRESH */}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">

          <div
            role="group"
            aria-label="Filter reservations"
            className="flex max-w-full flex-wrap gap-1 rounded-xl border border-border bg-soft-white p-1.5"
          >

            {TABS.map((tab) => {
              const Icon = tab.icon;

              const selected =
                activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setActiveTab(tab.id)
                  }
                  className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${
                    selected
                      ? "bg-espresso text-soft-white"
                      : "text-muted hover:bg-cream hover:text-coffee"
                  }`}
                >

                  <Icon size={16} />

                  {tab.label}

                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      selected
                        ? "bg-white/15 text-white"
                        : "bg-cream text-coffee"
                    }`}
                  >
                    {loading || error
                      ? "—"
                      : tabCounts[tab.id]}
                  </span>

                </button>
              );
            })}

          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || cancelling}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-soft-white px-4 py-3 text-xs font-medium text-coffee transition-colors hover:border-coffee disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                loading ? "animate-spin" : ""
              }
            />

            Refresh
          </button>

        </div>

        {/* RESERVATION LIST */}

        <div className="mt-6">

          {loading ? (

            <div
              role="status"
              className="flex min-h-64 flex-col items-center justify-center gap-4"
            >

              <LoaderCircle
                size={32}
                className="animate-spin text-coffee"
              />

              <p className="text-sm text-muted">
                Loading your reservations...
              </p>

            </div>

          ) : error ? (

            <div
              role="alert"
              className="rounded-3xl border border-border bg-soft-white p-8 text-center"
            >

              <AlertCircle
                size={35}
                className="mx-auto text-danger"
              />

              <h2 className="mt-4 text-lg font-semibold text-espresso">
                Unable to load reservations
              </h2>

              <p className="mt-3 text-sm text-muted">
                {error}
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                className="btn-primary mt-5 inline-flex items-center gap-2"
              >
                <RefreshCw size={17} />
                Try Again
              </button>

            </div>

          ) : displayedReservations.length === 0 ? (

            <div className="rounded-3xl border border-dashed border-coffee/25 bg-soft-white p-8 text-center md:p-14">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-cream text-coffee">

                {activeTab === "history" ? (
                  <History size={34} />
                ) : (
                  <CalendarDays size={34} />
                )}

              </div>

              <h2 className="mt-5 text-xl font-semibold text-espresso">
                {activeTab === "history"
                  ? "No reservation history yet"
                  : activeTab === "upcoming"
                  ? "No upcoming reservations"
                  : "No reservations yet"}
              </h2>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
                {activeTab === "history"
                  ? "Your past reservations will appear here."
                  : "Make your next coffee moment special. Reserve a table at Brew & Bloom today."}
              </p>

              <Link
                to="/reservations"
                className="btn-primary mt-6 inline-flex items-center gap-2"
              >
                Reserve a Table
                <ArrowRight size={17} />
              </Link>

            </div>

          ) : (

            <div className="grid items-start gap-5 xl:grid-cols-2">

              {displayedReservations.map(
                (reservation) => (
                  <ReservationCard
                    key={reservation.id}
                    reservation={reservation}
                    onCancel={handleOpenCancel}
                  />
                )
              )}

            </div>

          )}

        </div>

      </section>

      {/* CANCELLATION MODAL */}

      {selectedReservation && (
        <CancelReservationModal
          key={selectedReservation.id}
          reservation={selectedReservation}
          onClose={handleCloseCancel}
          onConfirm={handleCancelReservation}
          submitting={cancelling}
          error={cancelError}
        />
      )}

    </div>
  );
}