import {
  Search,
  CalendarDays,
  RotateCcw,
} from "lucide-react";

const STATUS_FILTERS = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CHECKED_IN", label: "Checked In" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REJECTED", label: "Rejected" },
  { value: "NO_SHOW", label: "No Show" },
  { value: "EXPIRED", label: "Expired" },
];

export default function ReservationFilters({
  search,
  date,
  status,
  onSearchChange,
  onDateChange,
  onStatusChange,
  onClear,
  disabled = false,
}) {
  return (
    <section
      aria-label="Reservation filters"
      className="rounded-2xl border border-border bg-soft-white p-4 shadow-soft sm:p-5"
    >
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-espresso">
          Search & Filters
        </h2>

        <p className="mt-1 text-xs text-muted">
          Find reservations by customer, date or status.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_190px_190px_auto] xl:items-end">

        {/* Customer Search */}

        <div>
          <label
            htmlFor="reservation-search"
            className="mb-2 block text-xs font-medium text-espresso"
          >
            Search reservations
          </label>

          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              id="reservation-search"
              type="search"
              placeholder="Name, email, phone or reference..."
              value={search}
              disabled={disabled}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              className="input-field pl-11"
            />
          </div>
        </div>

        {/* Reservation Date */}

        <div>
          <label
            htmlFor="reservation-date-filter"
            className="mb-2 flex items-center gap-2 text-xs font-medium text-espresso"
          >
            <CalendarDays size={14} />
            Reservation date
          </label>

          <input
            id="reservation-date-filter"
            type="date"
            value={date}
            disabled={disabled}
            onChange={(event) =>
              onDateChange(event.target.value)
            }
            className="input-field"
          />
        </div>

        {/* Reservation Status */}

        <div>
          <label
            htmlFor="reservation-status-filter"
            className="mb-2 block text-xs font-medium text-espresso"
          >
            Status
          </label>

          <select
            id="reservation-status-filter"
            value={status}
            disabled={disabled}
            onChange={(event) =>
              onStatusChange(event.target.value)
            }
            className="input-field"
          >
            {STATUS_FILTERS.map((item) => (
              <option
                key={item.value}
                value={item.value}
              >
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Filters */}

        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-xs font-medium text-coffee transition hover:bg-cream disabled:opacity-50"
        >
          <RotateCcw size={15} />
          Clear Filters
        </button>

      </div>
    </section>
  );
}