import { useEffect, useRef, useState } from "react";
import { Armchair, Loader2, X } from "lucide-react";

const LOCATIONS = [
  { value: "INDOOR", label: "Indoor" },
  { value: "OUTDOOR", label: "Outdoor" },
  { value: "WINDOW_SIDE", label: "Window Side" },
  { value: "PRIVATE_AREA", label: "Private Area" },
];

export default function TableFormModal({
  table,
  onClose,
  onSave,
  saving,
  error,
}) {
  const dialogRef = useRef(null);

  const [form, setForm] = useState({
    tableNumber: table?.tableNumber ?? "",
    name: table?.name ?? "",
    seatingCapacity: table?.seatingCapacity ?? 2,
    location: table?.location ?? "INDOOR",
  });

  const [validationError, setValidationError] = useState("");

  const isEditing = Boolean(table);
  const occupied = Boolean(table?.occupied);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setValidationError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    const tableNumber = form.tableNumber
      .trim()
      .toUpperCase();

    const name = form.name.trim();
    const seatingCapacity = Number(form.seatingCapacity);

    if (
      !tableNumber ||
      tableNumber.length > 20 ||
      !/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(tableNumber)
    ) {
      setValidationError(
        "Enter a valid table number, such as 01 or A-01."
      );
      return;
    }

    if (!name || name.length > 100) {
      setValidationError("Enter a valid table name.");
      return;
    }

    if (
      !Number.isInteger(seatingCapacity) ||
      seatingCapacity < 1 ||
      seatingCapacity > 20
    ) {
      setValidationError(
        "Seating capacity must be between 1 and 20."
      );
      return;
    }

    if (!LOCATIONS.some((item) => item.value === form.location)) {
      setValidationError("Select a valid location.");
      return;
    }

    await onSave({
      tableNumber,
      name,
      seatingCapacity,
      location: form.location,
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="table-form-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)]
                 max-w-xl overflow-y-auto rounded-3xl bg-soft-white
                 p-0 text-espresso shadow-2xl backdrop:bg-espresso/60
                 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-border p-6">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-cream p-3 text-coffee">
            <Armchair size={25} />
          </div>

          <div>
            <h2
              id="table-form-title"
              className="text-xl font-semibold"
            >
              {isEditing ? "Edit Table" : "Add New Table"}
            </h2>

            <p className="mt-1 text-xs text-muted">
              {isEditing
                ? "Update your café table information."
                : "Create a new table for your café."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Close table form"
          className="rounded-full p-2 text-muted hover:bg-cream
                     disabled:opacity-50"
        >
          <X size={21} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        {(validationError || error) && (
          <div
            role="alert"
            className="rounded-xl border border-danger/20
                       bg-danger/5 p-4 text-sm text-danger"
          >
            {validationError || error}
          </div>
        )}

        {occupied && (
          <div className="rounded-xl bg-warning/10 p-4 text-xs
                          leading-relaxed text-coffee">
            This table has an open customer session.
            Only its name can be changed.
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="table-number"
              className="mb-2 block text-sm font-medium"
            >
              Table Number *
            </label>

            <input
              id="table-number"
              className="input-field disabled:opacity-60"
              value={form.tableNumber}
              onChange={(event) =>
                updateField("tableNumber", event.target.value)
              }
              placeholder="e.g. 07"
              maxLength={20}
              required
              disabled={saving || occupied}
            />
          </div>

          <div>
            <label
              htmlFor="table-name"
              className="mb-2 block text-sm font-medium"
            >
              Table Name *
            </label>

            <input
              id="table-name"
              className="input-field"
              value={form.name}
              onChange={(event) =>
                updateField("name", event.target.value)
              }
              placeholder="e.g. Table 07"
              maxLength={100}
              required
              disabled={saving}
            />
          </div>

          <div>
            <label
              htmlFor="table-capacity"
              className="mb-2 block text-sm font-medium"
            >
              Seating Capacity *
            </label>

            <input
              id="table-capacity"
              type="number"
              min={1}
              max={20}
              step={1}
              className="input-field disabled:opacity-60"
              value={form.seatingCapacity}
              onChange={(event) =>
                updateField("seatingCapacity", event.target.value)
              }
              required
              disabled={saving || occupied}
            />
          </div>

          <div>
            <label
              htmlFor="table-location"
              className="mb-2 block text-sm font-medium"
            >
              Location *
            </label>

            <select
              id="table-location"
              className="input-field disabled:opacity-60"
              value={form.location}
              onChange={(event) =>
                updateField("location", event.target.value)
              }
              disabled={saving || occupied}
              required
            >
              {LOCATIONS.map((location) => (
                <option
                  key={location.value}
                  value={location.value}
                >
                  {location.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-cream/60 p-4">
          <div className="flex items-center gap-4">
            <Armchair size={30} className="text-coffee" />

            <div className="min-w-0">
              <p className="text-xs text-muted">Table Preview</p>

              <h3 className="break-words font-semibold">
                {form.name.trim() || "New Table"}
              </h3>

              <p className="mt-1 text-xs text-muted">
                No. {form.tableNumber || "—"} ·{" "}
                {form.seatingCapacity || "—"} seats ·{" "}
                {
                  LOCATIONS.find(
                    (item) => item.value === form.location
                  )?.label
                }
              </p>
            </div>
          </div>
        </div>

        {!isEditing && (
          <p className="text-xs leading-relaxed text-muted">
            New tables are activated automatically.
            A table screen can be registered after creation.
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-secondary"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary"
          >
            {saving && (
              <Loader2 size={17} className="animate-spin" />
            )}

            {saving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Table"}
          </button>
        </div>
      </form>
    </dialog>
  );
}