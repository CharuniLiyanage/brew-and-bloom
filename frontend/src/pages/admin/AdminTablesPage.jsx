import DeviceManagementModal from "../../components/admin/tables/DeviceManagementModal";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Armchair,
  Plus,
  Search,
  RefreshCw,
  Users,
  CheckCircle2,
  Wrench,
  Tablet,
  Power,
  CalendarDays,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";

import adminTableService from "../../services/adminTableService";
import TableCard from "../../components/admin/tables/TableCard";
import TableFormModal from "../../components/admin/tables/TableFormModal";

const STATUS_FILTERS = [
  { value: "ALL", label: "All Statuses" },
  { value: "AVAILABLE", label: "Available" },
  { value: "OCCUPIED", label: "Occupied" },
  { value: "RESERVED", label: "Reserved" },
  { value: "MAINTENANCE", label: "Maintenance" },
  { value: "INACTIVE", label: "Inactive" },
];

const LOCATION_FILTERS = [
  { value: "ALL", label: "All Locations" },
  { value: "INDOOR", label: "Indoor" },
  { value: "OUTDOOR", label: "Outdoor" },
  { value: "WINDOW_SIDE", label: "Window Side" },
  { value: "PRIVATE_AREA", label: "Private Area" },
];

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (data?.validationErrors) {
    const messages = Object.values(
      data.validationErrors
    ).flat();

    if (messages.length) {
      return messages.join(" ");
    }
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (error?.response?.status === 403) {
    return "You do not have permission to manage tables.";
  }

  if (!error?.response) {
    return "Unable to connect to the server. Refresh the page before retrying.";
  }

  return "Something went wrong. Please try again.";
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-border
                    bg-soft-white p-4 shadow-soft sm:p-5">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-4 text-2xl font-semibold text-espresso">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted">
        {title}
      </p>
    </div>
  );
}

function ConfirmationDialog({
  action,
  onClose,
  onConfirm,
  busy,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="table-confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)]
                 max-w-md rounded-3xl bg-soft-white p-6
                 text-espresso shadow-2xl
                 backdrop:bg-espresso/60
                 backdrop:backdrop-blur-sm"
    >
      <div className="mb-4 flex h-12 w-12 items-center
                      justify-center rounded-2xl bg-cream text-coffee">
        <AlertCircle size={25} />
      </div>

      <h2
        id="table-confirm-title"
        className="text-lg font-semibold"
      >
        {action.title}
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        {action.message}
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          className="btn-secondary"
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </button>

        <button
          type="button"
          className="btn-primary"
          disabled={busy}
          onClick={onConfirm}
        >
          {busy && (
            <Loader2 size={16} className="animate-spin" />
          )}

          {busy ? "Updating..." : "Confirm"}
        </button>
      </div>
    </dialog>
  );
}

export default function AdminTablesPage() {
  const [tables, setTables] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyTableId, setBusyTableId] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [deviceTable, setDeviceTable] = useState(null);
  const [editingTable, setEditingTable] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const [needsRefresh, setNeedsRefresh] = useState(false);

  const requestRef = useRef(null);
  const mutationRef = useRef(false);
  const mountedRef = useRef(false);

  const isMutating = saving || Boolean(busyTableId);

  const loadTables = useCallback(async () => {
    requestRef.current?.abort();

    const controller = new AbortController();
    requestRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const data = await adminTableService.getTables({
        signal: controller.signal,
      });

      if (!Array.isArray(data)) {
        throw new Error("Invalid table response");
      }

      if (!controller.signal.aborted) {
        setTables(data);
        setNeedsRefresh(false);
      }
    } catch (requestError) {
      if (!controller.signal.aborted) {
        setError(getErrorMessage(requestError));
        setNeedsRefresh(true);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    loadTables();

    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
    };
  }, [loadTables]);

  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => {
      setSuccess("");
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [success]);

  const stats = useMemo(() => {
    return {
      total: tables.length,

      available: tables.filter(
        (table) => table.displayStatus === "AVAILABLE"
      ).length,

      occupied: tables.filter(
        (table) => table.displayStatus === "OCCUPIED"
      ).length,

      reserved: tables.filter(
        (table) => table.displayStatus === "RESERVED"
      ).length,

      maintenance: tables.filter(
        (table) => table.displayStatus === "MAINTENANCE"
      ).length,

      inactive: tables.filter(
        (table) => !table.active
      ).length,

      devices: tables.filter(
        (table) => table.deviceAssigned
      ).length,

      seats: tables
        .filter((table) => table.active)
        .reduce(
          (sum, table) =>
            sum + Number(table.seatingCapacity || 0),
          0
        ),
    };
  }, [tables]);

  const filteredTables = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return tables
      .filter((table) => {
        const matchesSearch =
          !keyword ||
          table.name?.toLowerCase().includes(keyword) ||
          table.tableNumber?.toLowerCase().includes(keyword);

        const matchesStatus =
          statusFilter === "ALL" ||
          table.displayStatus === statusFilter;

        const matchesLocation =
          locationFilter === "ALL" ||
          table.location === locationFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesLocation
        );
      })
      .sort((first, second) =>
        first.tableNumber.localeCompare(
          second.tableNumber,
          undefined,
          { numeric: true }
        )
      );
  }, [tables, search, statusFilter, locationFilter]);

  function openCreateForm() {
    setEditingTable(null);
    setFormError("");
    setFormOpen(true);
  }

  function openEditForm(table) {
    setEditingTable(table);
    setFormError("");
    setFormOpen(true);
  }

  function closeForm() {
    if (mutationRef.current) return;

    setFormOpen(false);
    setEditingTable(null);
    setFormError("");
  }

  function isUncertainError(requestError) {
    return (
      !requestError?.response ||
      requestError.response.status >= 500
    );
  }

  async function handleSave(payload) {
    if (mutationRef.current || needsRefresh) return;

    mutationRef.current = true;

    setSaving(true);
    setFormError("");
    setError("");
    setSuccess("");

    try {
      if (editingTable) {
        await adminTableService.updateTable(
          editingTable.id,
          payload
        );
      } else {
        await adminTableService.createTable(payload);
      }

      if (!mountedRef.current) return;

      setSuccess(
        editingTable
          ? "Table updated successfully."
          : "New table created successfully."
      );

      setFormOpen(false);
      setEditingTable(null);

      await loadTables();
    } catch (requestError) {
      if (!mountedRef.current) return;

      if (isUncertainError(requestError)) {
        setNeedsRefresh(true);
        setFormOpen(false);
        setEditingTable(null);

        setError(
          "The result could not be confirmed. Refresh tables before retrying."
        );
      } else {
        setFormError(getErrorMessage(requestError));
      }
    } finally {
      mutationRef.current = false;

      if (mountedRef.current) {
        setSaving(false);
      }
    }
  }

  function handleToggleActive(table) {
    if (table.occupied || mutationRef.current) return;

    setConfirmation({
      table,
      type: "ACTIVE",
      title: table.active
        ? "Deactivate Table?"
        : "Activate Table?",
      message: table.active
        ? `${table.name} will no longer be available for new customer sessions. Existing records will be preserved.`
        : `${table.name} will be activated. Any existing maintenance status will remain unchanged.`,
    });
  }

  function handleToggleMaintenance(table) {
    if (
      table.occupied ||
      !table.active ||
      mutationRef.current
    ) {
      return;
    }

    const maintenance =
      table.operationalStatus === "MAINTENANCE";

    setConfirmation({
      table,
      type: "MAINTENANCE",
      title: maintenance
        ? "End Maintenance?"
        : "Enable Maintenance?",
      message: maintenance
        ? `${table.name} will return to operational status.`
        : `${table.name} will be unavailable for new customer sessions until maintenance ends.`,
    });
  }

  async function handleConfirmAction() {
    if (
      !confirmation ||
      mutationRef.current ||
      needsRefresh
    ) {
      return;
    }

    const { table, type } = confirmation;

    mutationRef.current = true;

    setBusyTableId(table.id);
    setError("");
    setSuccess("");

    try {
      if (type === "ACTIVE") {
        if (table.active) {
          await adminTableService.deactivateTable(table.id);
        } else {
          await adminTableService.activateTable(table.id);
        }
      } else {
        await adminTableService.setMaintenance(
          table.id,
          table.operationalStatus !== "MAINTENANCE"
        );
      }

      if (!mountedRef.current) return;

      setConfirmation(null);
      setSuccess("Table status updated successfully.");

      await loadTables();
    } catch (requestError) {
      if (!mountedRef.current) return;

      setConfirmation(null);

      if (isUncertainError(requestError)) {
        setNeedsRefresh(true);

        setError(
          "The update could not be confirmed. Refresh tables before retrying."
        );
      } else {
        setError(getErrorMessage(requestError));
      }
    } finally {
      mutationRef.current = false;

      if (mountedRef.current) {
        setBusyTableId(null);
      }
    }
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setLocationFilter("ALL");
  }

  const controlsDisabled =
    loading || isMutating || needsRefresh;

  const statCards = [
    {
      title: "Total Tables",
      value: stats.total,
      icon: Armchair,
      color: "bg-cream text-coffee",
    },
    {
      title: "Available",
      value: stats.available,
      icon: CheckCircle2,
      color: "bg-success/10 text-success",
    },
    {
      title: "Occupied",
      value: stats.occupied,
      icon: Users,
      color: "bg-coffee/10 text-coffee",
    },
    {
      title: "Reserved",
      value: stats.reserved,
      icon: CalendarDays,
      color: "bg-warning/15 text-amber-800",
    },
    {
      title: "Maintenance",
      value: stats.maintenance,
      icon: Wrench,
      color: "bg-danger/10 text-danger",
    },
    {
      title: "Inactive",
      value: stats.inactive,
      icon: Power,
      color: "bg-gray-100 text-gray-500",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Page Header */}

      <div className="flex flex-col justify-between gap-5
                      sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase
                        tracking-[0.18em] text-coffee">
            CafÃ© Management
          </p>

          <h1 className="mt-2 text-2xl font-semibold
                         text-espresso sm:text-3xl">
            Table Management
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Manage cafÃ© tables, seating capacity and
            connected ordering screens.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={loadTables}
            disabled={loading || isMutating}
            className="btn-secondary"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            disabled={controlsDisabled}
            className="btn-primary"
          >
            <Plus size={19} />
            Add Table
          </button>
        </div>
      </div>

      {/* Feedback */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl
                     border border-success/20 bg-success/5
                     p-4 text-sm text-success"
        >
          <CheckCircle2 size={20} />

          <p className="flex-1">{success}</p>

          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() => setSuccess("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl
                     border border-danger/20 bg-danger/5
                     p-4 text-sm text-danger"
        >
          <AlertCircle size={20} />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={loadTables}
            disabled={loading || isMutating}
            className="font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-2 gap-3
                      md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => (
          <StatCard
            key={card.title}
            {...card}
            value={
              loading || needsRefresh ? "â€”" : card.value
            }
          />
        ))}
      </div>

      {/* Capacity Overview */}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl
                        bg-espresso p-5 text-soft-white">
          <div className="rounded-xl bg-white/10 p-3">
            <Users size={24} className="text-caramel" />
          </div>

          <div>
            <p className="text-xs text-white/60">
              Active Table Seating Capacity
            </p>

            <h3 className="mt-1 text-xl font-semibold">
              {loading || needsRefresh ? "â€”" : stats.seats} Seats
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl
                        bg-coffee-dark p-5 text-soft-white">
          <div className="rounded-xl bg-white/10 p-3">
            <Tablet size={24} className="text-caramel" />
          </div>

          <div>
            <p className="text-xs text-white/60">
              Assigned Table Screens
            </p>

            <h3 className="mt-1 text-xl font-semibold">
              {loading || needsRefresh ? "â€”" : stats.devices}
              {" "}Devices
            </h3>
          </div>
        </div>
      </div>

      {/* Search & Filters */}

      <div className="rounded-2xl border border-border
                      bg-soft-white p-4 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2
                         -translate-y-1/2 text-muted"
            />

            <input
              type="search"
              aria-label="Search tables"
              placeholder="Search by table name or number..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="input-field pl-11"
            />
          </div>

          <select
            aria-label="Filter by table status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="input-field lg:w-44"
          >
            {STATUS_FILTERS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by table location"
            value={locationFilter}
            onChange={(event) =>
              setLocationFilter(event.target.value)
            }
            className="input-field lg:w-44"
          >
            {LOCATION_FILTERS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl border border-border
                       px-4 py-3 text-xs font-medium
                       text-coffee hover:bg-cream"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Table Grid */}

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-espresso">
            CafÃ© Tables
          </h2>

          {!loading && !needsRefresh && (
            <span className="text-xs text-muted">
              Showing {filteredTables.length} of {tables.length}
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2
                          xl:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse space-y-5 rounded-2xl
                           border border-border bg-soft-white p-5"
              >
                <div className="h-14 w-14 rounded-2xl bg-cream" />
                <div className="h-5 w-32 rounded bg-cream" />
                <div className="h-4 w-40 rounded bg-cream" />
                <div className="h-28 rounded-xl bg-cream" />
                <div className="h-11 rounded-xl bg-cream" />
              </div>
            ))}
          </div>
        ) : needsRefresh && tables.length === 0 ? (
          <div className="rounded-2xl border border-border
                          bg-soft-white p-12 text-center">
            <AlertCircle
              size={35}
              className="mx-auto text-danger"
            />

            <h3 className="mt-4 font-semibold">
              Unable to load tables
            </h3>

            <button
              type="button"
              className="btn-primary mt-5"
              onClick={loadTables}
            >
              Try Again
            </button>
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="rounded-2xl border border-dashed
                          border-border bg-soft-white p-12 text-center">
            <Armchair
              size={45}
              className="mx-auto text-coffee-light"
              strokeWidth={1.5}
            />

            <h3 className="mt-4 text-lg font-semibold text-espresso">
              {tables.length === 0
                ? "No Tables Yet"
                : "No Matching Tables"}
            </h3>

            <p className="mt-2 text-sm text-muted">
              {tables.length === 0
                ? "Create your first cafÃ© table to get started."
                : "Try changing your search or filters."}
            </p>

            <button
              type="button"
              className="btn-primary mt-5"
              disabled={controlsDisabled}
              onClick={
                tables.length === 0
                  ? openCreateForm
                  : clearFilters
              }
            >
              {tables.length === 0
                ? "Add First Table"
                : "Clear Filters"}
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2
                          xl:grid-cols-3 2xl:grid-cols-4">
            {filteredTables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                onEdit={openEditForm}
                onToggleActive={handleToggleActive}
                onToggleMaintenance={handleToggleMaintenance}
                onManageDevice={setDeviceTable}
                busy={busyTableId === table.id}
                disabled={controlsDisabled}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}

      {deviceTable && (
        <DeviceManagementModal
          table={deviceTable}
          onClose={() => setDeviceTable(null)}
          onChanged={loadTables}
        />
      )}

      {formOpen && (
        <TableFormModal
          key={editingTable?.id ?? "new-table"}
          table={editingTable}
          onClose={closeForm}
          onSave={handleSave}
          saving={saving}
          error={formError}
        />
      )}

      {confirmation && (
        <ConfirmationDialog
          action={confirmation}
          onClose={() => {
            if (!mutationRef.current) {
              setConfirmation(null);
            }
          }}
          onConfirm={handleConfirmAction}
          busy={Boolean(busyTableId)}
        />
      )}
    </div>
  );
}
