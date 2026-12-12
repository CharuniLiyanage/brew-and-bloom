import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Activity,
  ClipboardList,
  Users,
  XCircle,
  RefreshCw,
  Search,
  Armchair,
  Clock3,
  Tablet,
  Loader2,
  AlertCircle,
  Coffee,
} from "lucide-react";

import adminSessionService from "../../services/adminSessionService";

const STATUS_CONFIG = {
  ACTIVE: {
    label: "Active",
    style: "bg-success/10 text-success",
  },

  BILL_REQUESTED: {
    label: "Bill Requested",
    style: "bg-warning/15 text-coffee",
  },

  CLOSED: {
    label: "Closed",
    style: "bg-coffee/10 text-coffee",
  },

  CANCELLED: {
    label: "Cancelled",
    style: "bg-danger/10 text-danger",
  },
};

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Colombo",
    }
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-border
                    bg-soft-white p-5 shadow-sm">

      <div className="inline-flex rounded-xl
                      bg-cream p-3 text-coffee">

        <Icon size={22} />
      </div>

      <p className="mt-4 text-xs text-muted">
        {label}
      </p>

      <p className="mt-2 text-3xl font-semibold
                    text-espresso">
        {value}
      </p>
    </div>
  );
}

export default function AdminTableSessionsPage() {
  const [sessions, setSessions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const requestRef = useRef(null);

  const loadSessions = useCallback(async () => {
    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const data =
        await adminSessionService.getAllSessions({
          signal: controller.signal,
        });

      if (!controller.signal.aborted) {
        setSessions(data);
      }
    } catch (requestError) {
      if (controller.signal.aborted) return;

      setError(
        requestError.response?.data?.message ||
          "Unable to load table sessions."
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadSessions();

    return () => {
      requestRef.current?.abort();
    };
  }, [loadSessions]);

  const stats = useMemo(() => {
    const openSessions = sessions.filter(
      (session) => session.open
    );

    return {
      total: sessions.length,

      open: openSessions.length,

      guests: openSessions.reduce(
        (sum, session) =>
          sum + Number(session.guestCount || 0),
        0
      ),

      cancelled: sessions.filter(
        (session) =>
          session.status === "CANCELLED"
      ).length,
    };
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sessions.filter((session) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        (
          statusFilter === "OPEN"
            ? session.open
            : session.status === statusFilter
        );

      const searchableText = [
        session.sessionNumber,
        session.tableNumber,
        session.tableName,
        session.deviceName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesStatus &&
        searchableText.includes(query)
      );
    });
  }, [sessions, search, statusFilter]);

  return (
    <div className="space-y-7">

      {/* Header */}

      <header className="flex flex-wrap
                         items-center
                         justify-between gap-4">

        <div>
          <p className="text-xs font-medium
                        uppercase tracking-[0.2em]
                        text-coffee-light">
            Café Operations
          </p>

          <h1 className="mt-2 text-2xl
                         font-semibold text-espresso
                         sm:text-3xl">
            Table Sessions
          </h1>

          <p className="mt-2 text-sm text-muted">
            Monitor customer experiences and session history.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={loadSessions}
          className="btn-secondary flex
                     items-center gap-2"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </header>

      {/* Statistics */}

      <div className="grid grid-cols-2
                      gap-4 xl:grid-cols-4">

        <StatCard
          icon={ClipboardList}
          label="Total Sessions"
          value={stats.total}
        />

        <StatCard
          icon={Activity}
          label="Open Sessions"
          value={stats.open}
        />

        <StatCard
          icon={Users}
          label="Current Guests"
          value={stats.guests}
        />

        <StatCard
          icon={XCircle}
          label="Cancelled Sessions"
          value={stats.cancelled}
        />
      </div>

      {/* Filters */}

      <div className="flex flex-wrap
                      items-center gap-4
                      rounded-2xl border border-border
                      bg-soft-white p-4">

        <div className="relative min-w-[200px] flex-1">

          <Search
            size={18}
            className="absolute left-4 top-1/2
                       -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search table or session..."
            className="input-field pl-11"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          aria-label="Filter session status"
          className="rounded-xl border border-border
                     bg-cream px-4 py-3
                     text-sm text-espresso"
        >
          <option value="ALL">All Sessions</option>
          <option value="OPEN">Open Sessions</option>
          <option value="ACTIVE">Active</option>
          <option value="BILL_REQUESTED">
            Bill Requested
          </option>
          <option value="CLOSED">Closed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3
                     rounded-xl bg-danger/10
                     p-4 text-sm text-danger"
        >
          <AlertCircle size={20} />

          {error}
        </div>
      )}

      {/* Session Cards */}

      {loading ? (

        <div className="flex flex-col
                        items-center py-20">

          <Loader2
            size={30}
            className="animate-spin text-coffee"
          />

          <p className="mt-4 text-sm text-muted">
            Loading table sessions...
          </p>
        </div>

      ) : filteredSessions.length === 0 ? (

        <div className="rounded-3xl border
                        border-dashed border-border
                        bg-soft-white p-14 text-center">

          <Coffee
            size={44}
            className="mx-auto text-coffee-light"
          />

          <h2 className="mt-4 font-semibold
                         text-espresso">
            No Sessions Found
          </h2>

          <p className="mt-2 text-sm text-muted">
            {error
              ? "Refresh to try again."
              : "Customer sessions will appear here."}
          </p>
        </div>

      ) : (

        <div className="grid gap-5
                        md:grid-cols-2
                        2xl:grid-cols-3">

          {filteredSessions.map((session) => {
            const status =
              STATUS_CONFIG[session.status] || {
                label: session.status,
                style: "bg-cream text-coffee",
              };

            return (
              <article
                key={session.id}
                className="rounded-2xl border
                           border-border bg-soft-white
                           p-5 shadow-sm"
              >

                <div className="flex items-start
                                justify-between gap-3">

                  <div className="flex min-w-0
                                  items-center gap-3">

                    <div className="rounded-xl
                                    bg-cream p-3
                                    text-coffee">

                      <Armchair size={24} />
                    </div>

                    <div className="min-w-0">

                      <h2 className="break-words
                                     text-sm
                                     font-semibold
                                     text-espresso">
                        {session.tableName}
                      </h2>

                      <p className="mt-1 text-xs
                                    text-muted">
                        Table {session.tableNumber}
                      </p>
                    </div>
                  </div>

                  <span className={`shrink-0
                    rounded-full px-3 py-1.5
                    text-[10px] font-medium
                    ${status.style}`}>

                    {status.label}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2
                                gap-3">

                  <div className="rounded-xl
                                  bg-cream/70 p-3">

                    <Users
                      size={18}
                      className="text-coffee"
                    />

                    <p className="mt-2 text-lg
                                  font-semibold">
                      {session.guestCount}
                    </p>

                    <p className="text-[10px]
                                  text-muted">
                      Guests
                    </p>
                  </div>

                  <div className="rounded-xl
                                  bg-cream/70 p-3">

                    <Armchair
                      size={18}
                      className="text-coffee"
                    />

                    <p className="mt-2 text-lg
                                  font-semibold">
                      {session.seatingCapacity}
                    </p>

                    <p className="text-[10px]
                                  text-muted">
                      Table Capacity
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3
                                border-t border-border
                                pt-4 text-xs">

                  <div className="flex
                                  items-center gap-2">

                    <Tablet
                      size={16}
                      className="shrink-0 text-coffee"
                    />

                    <span className="break-words
                                     text-muted">
                      {session.deviceName}
                    </span>
                  </div>

                  <div className="flex
                                  items-center gap-2">

                    <Clock3
                      size={16}
                      className="text-coffee"
                    />

                    <span className="text-muted">
                      Started:{" "}
                      {formatDate(session.startedAt)}
                    </span>
                  </div>

                  {session.endedAt && (
                    <div className="flex
                                    items-center gap-2">

                      <Clock3
                        size={16}
                        className="text-coffee"
                      />

                      <span className="text-muted">
                        Ended:{" "}
                        {formatDate(session.endedAt)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 rounded-lg
                                bg-cream/70 p-3">

                  <p className="text-[10px]
                                text-muted">
                    Session Number
                  </p>

                  <p className="mt-1 break-all
                                font-mono text-[10px]
                                text-coffee">
                    {session.sessionNumber}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted">
        Showing {filteredSessions.length} of{" "}
        {sessions.length} sessions.
        {error && " Information may be outdated."}
      </p>
    </div>
  );
}