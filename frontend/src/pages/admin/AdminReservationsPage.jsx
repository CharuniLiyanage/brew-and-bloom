import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  Settings,
  RefreshCw,
  CheckCircle2,
  X,
} from "lucide-react";

import AdminPageHeader from "../../components/admin/AdminPageHeader";

import {
  ErrorBanner,
  LoadingState,
} from "../../components/admin/AdminManagementUI";

import ReservationStats from "../../components/admin/reservations/ReservationStats";
import ReservationFilters from "../../components/admin/reservations/ReservationFilters";
import ReservationTable from "../../components/admin/reservations/ReservationTable";
import ReservationDetailsModal from "../../components/admin/reservations/ReservationDetailsModal";
import ReservationDecisionModal from "../../components/admin/reservations/ReservationDecisionModal";
import ReassignTableModal from "../../components/admin/reservations/ReassignTableModal";
import ReservationSettingsModal from "../../components/admin/reservations/ReservationSettingsModal";

import adminReservationService from "../../services/adminReservationService";
import useReservationPolling from "../../hooks/useReservationPolling";
import { BellRing, Wifi, WifiOff } from "lucide-react";

import {
  getCafeToday,
  getReservationError,
} from "../../utils/reservationUtils";

const SUCCESS_MESSAGES = {
  confirm: "Reservation confirmed successfully.",
  reject: "Reservation rejected successfully.",
  cancel: "Reservation cancelled successfully.",
  reassign: "Table reassigned successfully.",
  checkIn: "Customer checked in successfully. Table session activated.",
  noShow: "Reservation marked as No Show successfully.",
};

export default function AdminReservationsPage() {
  /* ========================================
     RESERVATION DATA
  ======================================== */

  const [reservations, setReservations] = useState([]);
  const [summary, setSummary] = useState(null);

  /* ========================================
     FILTERS
  ======================================== */

  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("ALL");

  /* ========================================
     LOADING AND FEEDBACK
  ======================================== */

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [liveError, setLiveError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [newReservationCount, setNewReservationCount] = useState(0);

  /* ========================================
     MODALS
  ======================================== */

  const [details, setDetails] = useState(null);
  const [decision, setDecision] = useState(null);
  const [reassign, setReassign] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  /* ========================================
     REQUEST CONTROL
  ======================================== */

  const requestRef = useRef(null);
  const detailsRequestRef = useRef(null);
  const mutationRef = useRef(false);
  const mountedRef = useRef(false);
  const knownPendingIdsRef = useRef(null);

  /* ========================================
     LOAD RESERVATIONS AND STATISTICS
  ======================================== */

  const loadReservations = useCallback(async (options = {}) => {
    const silent = options.silent === true;

    if (silent && (
      requestRef.current ||
      mutationRef.current
    )) {
      return;
    }

    requestRef.current?.abort();

    const controller = new AbortController();
    requestRef.current = controller;

    if (!silent) {
      setLoading(true);
      setError("");
    }

    try {
      const reservationsPromise =
        adminReservationService.getReservations({
          date,
          status,
          signal: controller.signal,
        });

      const pendingPromise =
        !date && status === "ALL"
          ? reservationsPromise
          : adminReservationService.getReservations({
              status: "PENDING",
              signal: controller.signal,
            });

      const [
        reservationData,
        summaryData,
        pendingData,
      ] = await Promise.all([
        reservationsPromise,
        adminReservationService.getSummary(date, {
          signal: controller.signal,
        }),
        pendingPromise,
      ]);

      if (
        !Array.isArray(reservationData) ||
        !Array.isArray(pendingData) ||
        !summaryData
      ) {
        throw new Error("Invalid reservation response.");
      }

      if (
        controller.signal.aborted ||
        !mountedRef.current
      ) {
        return;
      }

      const pendingIds = new Set(
        pendingData
          .filter(item => item.status === "PENDING")
          .map(item => item.id)
      );

      if (knownPendingIdsRef.current !== null) {
        const newCount = [...pendingIds].filter(
          id => !knownPendingIdsRef.current.has(id)
        ).length;

        if (newCount > 0) {
          setNewReservationCount(
            previous => previous + newCount
          );
        }
      }

      knownPendingIdsRef.current = pendingIds;

      setReservations(reservationData);
      setSummary(summaryData);
      setNeedsRefresh(false);
      setLiveError("");
      setLastUpdated(new Date());

    } catch (err) {
      if (
        controller.signal.aborted ||
        !mountedRef.current
      ) {
        return;
      }

      if (silent) {
        setLiveError(
          "Live updates temporarily unavailable. Retrying automatically."
        );
      } else {
        setError(
          getReservationError(
            err,
            "Unable to load reservations."
          )
        );

        setReservations([]);
        setSummary(null);
        setNeedsRefresh(true);
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;

        if (mountedRef.current && !silent) {
          setLoading(false);
        }
      }
    }
  }, [date, status]);

  /* ========================================
     INITIAL LOAD AND CLEANUP
  ======================================== */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      requestRef.current?.abort();
      detailsRequestRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    loadReservations();

    return () => {
      requestRef.current?.abort();
    };
  }, [loadReservations]);

  /* ========================================
     SUCCESS MESSAGE TIMEOUT
  ======================================== */

  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => {
      setSuccess("");
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [success]);

  /* ========================================
     CUSTOMER SEARCH
  ======================================== */

  const filteredReservations = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return reservations;
    }

    return reservations.filter((reservation) => {
      const searchableFields = [
        reservation.customerName,
        reservation.customerEmail,
        reservation.customerPhone,
        reservation.reservationReference,
        reservation.tableNumber,
      ];

      return searchableFields.some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword)
      );
    });
  }, [reservations, search]);

  /* ========================================
     FILTER ACTIONS
  ======================================== */

  function clearFilters() {
    setSearch("");
    setDate("");
    setStatus("ALL");
  }

  function showToday() {
    setDate(getCafeToday());
    setStatus("ALL");
    setSearch("");
  }

  /* ========================================
     VIEW RESERVATION DETAILS
  ======================================== */

  async function handleView(reservation) {
    if (busy || needsRefresh) return;

    detailsRequestRef.current?.abort();

    const controller = new AbortController();

    detailsRequestRef.current = controller;

    setDetails({
      loading: true,
      reservation: null,
      error: "",
    });

    try {
      const data =
        await adminReservationService.getReservationById(
          reservation.id,
          {
            signal: controller.signal,
          }
        );

      if (!controller.signal.aborted) {
        setDetails({
          loading: false,
          reservation: data,
          error: "",
        });
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setDetails({
          loading: false,
          reservation: null,
          error: getReservationError(
            err,
            "Unable to load reservation details."
          ),
        });
      }
    }
  }

  function closeDetails() {
    detailsRequestRef.current?.abort();
    setDetails(null);
  }

  /* ========================================
     OPEN MANAGEMENT MODALS
  ======================================== */

  function openDecision(reservation, action) {
    if (busy || needsRefresh) return;

    setModalError("");

    setDecision({
      reservation,
      action,
    });
  }

  function openReassign(reservation) {
    if (busy || needsRefresh) return;

    setModalError("");
    setReassign(reservation);
  }

  function closeDecision() {
    if (mutationRef.current) return;

    setDecision(null);
    setModalError("");
  }

  function closeReassign() {
    if (mutationRef.current) return;

    setReassign(null);
    setModalError("");
  }

  /* ========================================
     SHARED MUTATION HANDLER
  ======================================== */

  async function executeMutation(
    request,
    successMessage
  ) {
    if (
      mutationRef.current ||
      needsRefresh
    ) {
      return;
    }

    mutationRef.current = true;

    requestRef.current?.abort();

    setBusy(true);
    setModalError("");
    setError("");
    setSuccess("");

    try {
      await request();

      if (!mountedRef.current) return;

      setDecision(null);
      setReassign(null);
      setSuccess(successMessage);

      await loadReservations();
    } catch (err) {
      if (!mountedRef.current) return;

      const responseStatus =
        err?.response?.status;

      const uncertain =
        !err?.response ||
        responseStatus >= 500;

      if (
        uncertain ||
        responseStatus === 409
      ) {
        setDecision(null);
        setReassign(null);
        setNeedsRefresh(true);

        setError(
          uncertain
            ? "The update result could not be confirmed. Refresh reservations before retrying."
            : "Reservation data has changed or conflicts with another booking. Refresh reservations before retrying."
        );
      } else {
        setModalError(
          getReservationError(
            err,
            "Unable to update reservation."
          )
        );
      }
    } finally {
      mutationRef.current = false;

      if (mountedRef.current) {
        setBusy(false);
      }
    }
  }

  /* ========================================
     CONFIRM / REJECT / CANCEL
  ======================================== */

  async function handleDecision(payload) {
    if (!decision) return;

    const { reservation, action } = decision;

    const actions = {
      confirm: () =>
        adminReservationService.confirmReservation(
          reservation.id,
          payload
        ),

      reject: () =>
        adminReservationService.rejectReservation(
          reservation.id,
          payload
        ),

      cancel: () =>
        adminReservationService.cancelReservation(
          reservation.id,
          payload
        ),

      checkIn: () =>
        adminReservationService.checkInReservation(
          reservation.id
        ),

      noShow: () =>
        adminReservationService.markNoShow(
          reservation.id
        ),
    };

    const request = actions[action];

    if (!request) return;

    await executeMutation(
      request,
      SUCCESS_MESSAGES[action]
    );
  }

  /* ========================================
     REASSIGN TABLE
  ======================================== */

  async function handleReassign(payload) {
    if (!reassign) return;

    await executeMutation(
      () =>
        adminReservationService.reassignReservation(
          reassign.id,
          payload
        ),

      SUCCESS_MESSAGES.reassign
    );
  }

  /* ========================================
     RESERVATION SETTINGS
  ======================================== */

  function handleSettingsSaved() {
    setSettingsOpen(false);

    setSuccess(
      "Reservation settings updated successfully."
    );

    loadReservations();
  }

  const pollingEnabled = !(
    loading ||
    busy ||
    needsRefresh ||
    details ||
    decision ||
    reassign ||
    settingsOpen
  );

  useReservationPolling({
    onRefresh: () => loadReservations({ silent: true }),
    enabled: pollingEnabled,
    interval: 5000,
  });

  const controlsDisabled =
    loading || busy || needsRefresh;

  /* ========================================
     PAGE UI
  ======================================== */

  return (
    <div className="min-w-0 space-y-7">

      {/* PAGE HEADER */}

      <AdminPageHeader
        title="Reservation Management"
        eyebrow="Cafe Operations"
        icon={CalendarDays}
        description="Manage customer table reservations, booking approvals, assigned tables and reservation settings."
        actionLabel="Reservation Settings"
        actionIcon={Settings}
        actionDisabled={loading || busy}
        onAction={() => setSettingsOpen(true)}
      >
        <button
          type="button"
          onClick={loadReservations}
          disabled={loading || busy}
          className="btn-secondary"
        >
          <RefreshCw
            size={17}
            className={
              loading ? "animate-spin" : ""
            }
          />

          Refresh
        </button>
      </AdminPageHeader>

      {/* LIVE UPDATE STATUS */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-soft-white px-4 py-3">

        <div className={`flex items-center gap-2 text-xs font-semibold ${
          liveError || needsRefresh
            ? "text-warning"
            : pollingEnabled
              ? "text-success"
              : "text-muted"
        }`}>

          {liveError || needsRefresh ? (
            <WifiOff size={16} />
          ) : (
            <Wifi size={16} />
          )}

          {needsRefresh
            ? "Manual refresh required"
            : liveError
              ? "Connection interrupted"
              : pollingEnabled
                ? "Live updates enabled"
                : "Live updates paused"}
        </div>

        <p className="text-xs text-muted">
          {lastUpdated
            ? `Last updated: ${lastUpdated.toLocaleTimeString("en-LK", {
                timeZone: "Asia/Colombo",
              })}`
            : "Waiting for reservation data"}
        </p>

      </div>

      {liveError && !needsRefresh && (
        <div
          role="status"
          className="rounded-xl border border-warning/20 bg-warning/5 p-4 text-sm text-warning"
        >
          {liveError}
        </div>
      )}

      {/* NEW RESERVATION NOTIFICATION */}

      {newReservationCount > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-caramel/30 bg-cream p-4"
        >

          <div className="rounded-xl bg-caramel/15 p-3 text-coffee">
            <BellRing size={22} />
          </div>

          <div className="min-w-0 flex-1">

            <h3 className="text-sm font-semibold text-espresso">
              New reservation received
            </h3>

            <p className="mt-1 text-xs text-muted">
              {newReservationCount} new pending reservation(s) detected.
            </p>

            <button
              type="button"
              disabled={loading || busy || needsRefresh}
              onClick={() => {
                setDate("");
                setStatus("PENDING");
                setSearch("");
                setNewReservationCount(0);
              }}
              className="mt-3 text-xs font-semibold text-coffee underline disabled:opacity-50"
            >
              View pending reservations
            </button>

          </div>

          <button
            type="button"
            aria-label="Dismiss reservation notification"
            onClick={() => setNewReservationCount(0)}
            className="text-muted hover:text-coffee"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-success/20 bg-success/5 p-4 text-sm text-success"
        >
          <CheckCircle2
            size={20}
            className="shrink-0"
          />

          <p className="flex-1">
            {success}
          </p>

          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() => setSuccess("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <ErrorBanner
          message={error}
          onRetry={
            loading || busy
              ? undefined
              : loadReservations
          }
        />
      )}

      {/* DAILY STATISTICS */}

      <ReservationStats
        summary={summary}
        loading={loading}
      />

      {/* QUICK DATE FILTERS */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            disabled={loading || busy}
            onClick={showToday}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition disabled:opacity-50 ${
              date === getCafeToday()
                ? "border-coffee bg-coffee text-soft-white"
                : "border-border bg-soft-white text-coffee hover:bg-cream"
            }`}
          >
            Today's Reservations
          </button>

          <button
            type="button"
            disabled={loading || busy}
            onClick={clearFilters}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition disabled:opacity-50 ${
              !date
                ? "border-coffee bg-coffee text-soft-white"
                : "border-border bg-soft-white text-coffee hover:bg-cream"
            }`}
          >
            All Reservations
          </button>

        </div>

        <p className="text-xs text-muted">
          Time zone: Asia/Colombo
        </p>

      </div>

      {/* SEARCH AND FILTERS */}

      <ReservationFilters
        search={search}
        date={date}
        status={status}
        onSearchChange={setSearch}
        onDateChange={setDate}
        onStatusChange={setStatus}
        onClear={clearFilters}
        disabled={loading || busy}
      />

      {/* FILTER SUMMARY */}

      {!loading && !needsRefresh && (
        <div className="flex flex-wrap items-center justify-between gap-2">

          <p className="text-xs text-muted">
            Showing{" "}
            <span className="font-semibold text-coffee">
              {filteredReservations.length}
            </span>
            {" "}of {reservations.length} reservations
          </p>

          {!date && (
            <p className="text-xs text-muted">
              Statistics above represent all bookings.
            </p>
          )}

        </div>
      )}

      {/* RESERVATION TABLE */}

      {(!needsRefresh || loading) && (
        <ReservationTable
          reservations={filteredReservations}
          loading={loading}
          disabled={controlsDisabled}
          onView={handleView}
          onDecision={openDecision}
          onReassign={openReassign}
        />
      )}

      {/* DETAILS LOADING / ERROR MODAL */}

      {details &&
        (details.loading || details.error) && (
          <ReservationDetailsLoading
            loading={details.loading}
            error={details.error}
            onClose={closeDetails}
          />
        )}

      {/* RESERVATION DETAILS MODAL */}

      {details?.reservation && (
        <ReservationDetailsModal
          reservation={details.reservation}
          onClose={closeDetails}
        />
      )}

      {/* DECISION MODAL */}

      {decision && (
        <ReservationDecisionModal
          key={`${decision.reservation.id}-${decision.action}`}
          reservation={decision.reservation}
          action={decision.action}
          busy={busy}
          error={modalError}
          onClose={closeDecision}
          onConfirm={handleDecision}
        />
      )}

      {/* REASSIGN TABLE MODAL */}

      {reassign && (
        <ReassignTableModal
          key={reassign.id}
          reservation={reassign}
          busy={busy}
          error={modalError}
          onClose={closeReassign}
          onConfirm={handleReassign}
        />
      )}

      {/* SETTINGS MODAL */}

      {settingsOpen && (
        <ReservationSettingsModal
          onClose={() => setSettingsOpen(false)}
          onSaved={handleSettingsSaved}
        />
      )}

    </div>
  );
}

/* ========================================
   RESERVATION DETAILS LOADING MODAL
======================================== */

import AdminModal from "../../components/admin/AdminModal";

function ReservationDetailsLoading({
  loading,
  error,
  onClose,
}) {
  return (
    <AdminModal
      open
      title="Reservation Details"
      size="md"
      onClose={onClose}
    >
      {loading ? (
        <LoadingState />
      ) : (
        <ErrorBanner message={error} />
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="btn-secondary"
        >
          Close
        </button>
      </div>
    </AdminModal>
  );
}