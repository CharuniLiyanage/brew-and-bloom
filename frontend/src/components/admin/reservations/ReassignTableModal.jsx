import { useEffect, useRef, useState } from "react";

import {
  Armchair,
  ArrowLeftRight,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";

import AdminModal from "../AdminModal";
import adminTableService from "../../../services/adminTableService";

import {
  formatReservationDate,
  formatTimeRange,
  getReservationError,
} from "../../../utils/reservationUtils";

export default function ReassignTableModal({
  reservation,
  onClose,
  onConfirm,
  busy = false,
  error = "",
}) {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);

  const [selectedTableId, setSelectedTableId] =
    useState("");

  const [staffNotes, setStaffNotes] = useState(
    reservation?.staffNotes || ""
  );

  const submitRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTables() {
      setLoading(true);
      setLoadError("");

      try {
        const data =
          await adminTableService.getActiveTables({
            signal: controller.signal,
          });

        if (!controller.signal.aborted) {
          setTables(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setLoadError(
            getReservationError(
              err,
              "Unable to load tables."
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadTables();

    return () => controller.abort();
  }, [retry]);

  if (!reservation) return null;

  const eligibleTables = tables
    .filter(
      (table) =>
        table.id !== reservation.tableId &&
        table.active &&
        table.operationalStatus === "OPERATIONAL" &&
        table.deviceAssigned &&
        table.seatingCapacity >= reservation.guestCount
    )
    .sort(
      (a, b) =>
        a.seatingCapacity - b.seatingCapacity ||
        a.tableNumber.localeCompare(b.tableNumber)
    );

  const selectedTable = eligibleTables.find(
    (table) => table.id === selectedTableId
  );

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      busy ||
      loading ||
      !selectedTable ||
      submitRef.current
    ) {
      return;
    }

    submitRef.current = true;

    try {
      await onConfirm({
        tableId: selectedTableId,
        staffNotes: staffNotes.trim() || null,
      });
    } finally {
      submitRef.current = false;
    }
  }

  return (
    <AdminModal
      open
      title="Reassign Table"
      description="Assign a different table to this reservation."
      size="lg"
      busy={busy}
      onClose={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* Reservation Information */}

        <div className="rounded-2xl border border-border bg-cream/30 p-4">
          <p className="font-semibold text-espresso">
            {reservation.customerName}
          </p>

          <p className="mt-1 break-all text-xs text-muted">
            {reservation.reservationReference}
          </p>

          <p className="mt-3 text-sm text-coffee">
            {formatReservationDate(
              reservation.startAt
            )}
          </p>

          <p className="mt-1 text-xs text-muted">
            {formatTimeRange(
              reservation.startAt,
              reservation.endAt
            )}
          </p>

          <div className="mt-3 flex items-center gap-2 text-sm text-coffee">
            <Users size={17} />
            {reservation.guestCount} Guests
          </div>
        </div>

        {/* Table Assignment Preview */}

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">

          <div className="rounded-xl border border-border bg-cream/40 p-4 text-center">
            <Armchair
              size={25}
              className="mx-auto text-coffee"
            />

            <p className="mt-2 text-[11px] text-muted">
              Current Table
            </p>

            <p className="mt-1 font-semibold text-espresso">
              {reservation.tableNumber}
            </p>

            <p className="mt-1 text-xs text-muted">
              {reservation.tableCapacity} seats
            </p>
          </div>

          <ArrowLeftRight
            size={20}
            className="text-caramel"
          />

          <div className="rounded-xl border border-dashed border-caramel bg-caramel/5 p-4 text-center">
            <Armchair
              size={25}
              className="mx-auto text-caramel"
            />

            <p className="mt-2 text-[11px] text-muted">
              New Table
            </p>

            <p className="mt-1 font-semibold text-espresso">
              {selectedTable?.tableNumber ||
                "Not selected"}
            </p>

            <p className="mt-1 text-xs text-muted">
              {selectedTable
                ? `${selectedTable.seatingCapacity} seats`
                : "Select a table below"}
            </p>
          </div>

        </div>

        {/* Eligible Tables */}

        <section>
          <h3 className="text-sm font-semibold text-espresso">
            Select a New Table
          </h3>

          <p className="mt-1 text-xs text-muted">
            Showing operational tables with sufficient
            seating capacity.
          </p>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-10 text-sm text-muted">
              <Loader2
                size={20}
                className="animate-spin"
              />
              Loading tables...
            </div>
          ) : loadError ? (
            <div className="mt-4 rounded-xl border border-danger/20 bg-danger/5 p-4">
              <p className="text-sm text-danger">
                {loadError}
              </p>

              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  setRetry((previous) => previous + 1)
                }
                className="mt-3 text-xs font-semibold text-coffee underline"
              >
                Try Again
              </button>
            </div>
          ) : eligibleTables.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
              No other suitable tables found.
            </div>
          ) : (
            <div className="mt-4 grid max-h-64 gap-3 overflow-y-auto sm:grid-cols-2">

              {eligibleTables.map((table) => {
                const selected =
                  selectedTableId === table.id;

                return (
                  <button
                    key={table.id}
                    type="button"
                    disabled={busy}
                    aria-pressed={selected}
                    onClick={() =>
                      setSelectedTableId(table.id)
                    }
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-caramel bg-caramel/10 ring-1 ring-caramel"
                        : "border-border bg-soft-white hover:border-caramel"
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cream text-coffee">
                      <Armchair size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-espresso">
                        {table.tableNumber}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        {table.seatingCapacity} seats
                      </p>

                      <p className="mt-1 text-[10px] text-muted">
                        {table.location
                          ?.replaceAll("_", " ")}
                      </p>
                    </div>
                  </button>
                );
              })}

            </div>
          )}
        </section>

        {/* Availability Notice */}

        <div className="flex items-start gap-3 rounded-xl border border-caramel/30 bg-caramel/5 p-4 text-xs leading-relaxed text-coffee">
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          <p>
            Table availability for the reserved time
            will be validated by the system before
            reassignment is completed.
          </p>
        </div>

        {/* Staff Notes */}

        <div>
          <label
            htmlFor="reassign-notes"
            className="mb-2 block text-sm font-medium text-espresso"
          >
            Internal Staff Notes
          </label>

          <textarea
            id="reassign-notes"
            rows={3}
            maxLength={1000}
            value={staffNotes}
            disabled={busy}
            onChange={(event) =>
              setStaffNotes(event.target.value)
            }
            placeholder="Reason for changing the table..."
            className="input-field resize-y"
          />

          <p className="mt-1 text-right text-[10px] text-muted">
            {staffNotes.length}/1000
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-danger/20 bg-danger/5 p-4 text-sm text-danger"
          >
            {error}
          </div>
        )}

        {/* Footer */}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="btn-secondary"
          >
            Go Back
          </button>

          <button
            type="submit"
            disabled={
              busy ||
              loading ||
              !selectedTable
            }
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <Loader2
                size={17}
                className="animate-spin"
              />
            ) : (
              <ArrowLeftRight size={17} />
            )}

            {busy
              ? "Reassigning..."
              : "Reassign Table"}
          </button>

        </div>
      </form>
    </AdminModal>
  );
}