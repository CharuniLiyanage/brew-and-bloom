import {
  Armchair,
  Users,
  MapPin,
  Tablet,
  Wifi,
  WifiOff,
  Pencil,
  Power,
  Wrench,
  Loader2,
  Clock3,
} from "lucide-react";

const STATUS_CONFIG = {
  AVAILABLE: {
    label: "Available",
    style: "bg-success/10 text-success",
    dot: "bg-success",
  },
  OCCUPIED: {
    label: "Occupied",
    style: "bg-coffee/10 text-coffee",
    dot: "bg-coffee",
  },
  RESERVED: {
    label: "Reserved",
    style: "bg-warning/15 text-amber-800",
    dot: "bg-warning",
  },
  MAINTENANCE: {
    label: "Maintenance",
    style: "bg-danger/10 text-danger",
    dot: "bg-danger",
  },
  INACTIVE: {
    label: "Inactive",
    style: "bg-gray-100 text-gray-500",
    dot: "bg-gray-400",
  },
};

const LOCATION_LABELS = {
  INDOOR: "Indoor",
  OUTDOOR: "Outdoor",
  WINDOW_SIDE: "Window Side",
  PRIVATE_AREA: "Private Area",
};

export default function TableCard({
  table,
  onEdit,
  onToggleActive,
  onToggleMaintenance,
  onManageDevice,
  busy,
  disabled,
}) {
  const status = STATUS_CONFIG[table.displayStatus] ?? {
    label: "Unknown",
    style: "bg-gray-100 text-gray-500",
    dot: "bg-gray-400",
  };

  const maintenance =
    table.operationalStatus === "MAINTENANCE";

  const isDisabled = disabled || busy;

  return (
    <article
      className={`group flex flex-col rounded-2xl border
                  border-border bg-soft-white p-5 shadow-soft
                  transition-all duration-300 hover:shadow-card
                  ${!table.active ? "opacity-80" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-14 w-14 items-center justify-center
                        rounded-2xl bg-cream text-coffee">
          <Armchair size={29} strokeWidth={1.7} />
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full
                      px-3 py-1.5 text-[11px] font-medium
                      ${status.style}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
          />
          {status.label}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-[10px] font-medium uppercase
                      tracking-[0.15em] text-coffee">
          Table No. {table.tableNumber}
        </p>

        <h3 className="mt-1 break-words text-xl font-semibold text-espresso">
          {table.name}
        </h3>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4
                      text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <Users size={15} />
          {table.seatingCapacity} seats
        </span>

        <span className="inline-flex items-center gap-2">
          <MapPin size={15} />
          {LOCATION_LABELS[table.location] ?? table.location}
        </span>
      </div>

      <div className="mt-5 space-y-3 rounded-xl bg-cream/60 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs text-muted">
            <Tablet size={16} />
            Table Screen
          </span>

          {table.deviceAssigned ? (
            <span
              className={`flex items-center gap-1.5 text-xs
                          font-medium ${
                            table.deviceOnline
                              ? "text-success"
                              : "text-muted"
                          }`}
            >
              {table.deviceOnline ? (
                <Wifi size={14} />
              ) : (
                <WifiOff size={14} />
              )}

              {table.deviceOnline ? "Online" : "Offline"}
            </span>
          ) : (
            <span className="text-xs font-medium text-muted">
              Not assigned
            </span>
          )}
        </div>

        {table.deviceAssigned && (
          <p className="break-words text-xs text-coffee">
            {table.deviceName}
          </p>
        )}

        <div className="border-t border-border pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs text-muted">
              <Clock3 size={15} />
              Current Session
            </span>

            <span
              className={`text-xs font-medium ${
                table.occupied ? "text-coffee" : "text-muted"
              }`}
            >
              {table.occupied ? "Open" : "No session"}
            </span>
          </div>

          {table.occupied && (
            <div className="mt-2 space-y-1 text-xs text-coffee">
              <p className="break-all">
                {table.currentSessionNumber}
              </p>
              <p>{table.currentGuestCount} guests</p>
              <p>
                {table.currentSessionStatus?.replaceAll("_", " ")}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto pt-5">

        <button
          type="button"
          onClick={() => onManageDevice(table)}
          disabled={isDisabled}
          className="mb-3 flex w-full items-center
                     justify-center gap-2 rounded-xl
                     bg-coffee px-3 py-3 text-xs
                     font-medium text-white
                     hover:bg-coffee-dark
                     disabled:opacity-40"
        >
          <Tablet size={16} />
          Manage Device
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onEdit(table)}
            disabled={isDisabled}
            className="flex items-center justify-center gap-2
                       rounded-xl border border-border px-3 py-3
                       text-xs font-medium text-coffee
                       transition hover:border-coffee hover:bg-cream
                       disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Pencil size={14} />
            Edit Table
          </button>

          <button
            type="button"
            onClick={() => onToggleActive(table)}
            disabled={isDisabled || table.occupied}
            className={`flex items-center justify-center gap-2
                        rounded-xl border px-3 py-3 text-xs
                        font-medium transition
                        disabled:cursor-not-allowed disabled:opacity-40
                        ${
                          table.active
                            ? "border-danger/20 text-danger hover:bg-danger/5"
                            : "border-success/20 text-success hover:bg-success/5"
                        }`}
          >
            {busy ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Power size={14} />
            )}

            {table.active ? "Deactivate" : "Activate"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleMaintenance(table)}
          disabled={
            isDisabled ||
            !table.active ||
            table.occupied
          }
          className="mt-2 flex w-full items-center justify-center
                     gap-2 rounded-xl bg-cream px-3 py-3 text-xs
                     font-medium text-coffee transition
                     hover:bg-border disabled:cursor-not-allowed
                     disabled:opacity-40"
        >
          <Wrench size={14} />

          {maintenance
            ? "End Maintenance"
            : "Enable Maintenance"}
        </button>
      </div>
    </article>
  );
}
