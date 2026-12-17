import { useEffect, useRef, useState } from "react";

import {
  Settings2,
  Clock3,
  CalendarDays,
  Users,
  Loader2,
  Save,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import AdminModal from "../AdminModal";

import adminReservationService from "../../../services/adminReservationService";

import {
  getReservationError,
} from "../../../utils/reservationUtils";

const NUMBER_FIELDS = [
  {
    name: "reservationDurationMinutes",
    label: "Reservation Duration",
    unit: "minutes",
    min: 15,
    max: 480,
    description: "Duration allocated to each booking.",
  },
  {
    name: "slotIntervalMinutes",
    label: "Time Slot Interval",
    unit: "minutes",
    min: 5,
    max: 120,
    description: "Interval between booking start times.",
  },
  {
    name: "advanceBookingDays",
    label: "Advance Booking Limit",
    unit: "days",
    min: 1,
    max: 365,
    description: "Maximum days customers can book ahead.",
  },
  {
    name: "minimumAdvanceMinutes",
    label: "Minimum Advance Notice",
    unit: "minutes",
    min: 0,
    max: 1440,
    description: "Minimum notice required before a booking.",
  },
  {
    name: "lateArrivalMinutes",
    label: "Late Arrival Allowance",
    unit: "minutes",
    min: 0,
    max: 60,
    description: "Grace period before marking a no-show.",
  },
  {
    name: "pendingExpiryMinutes",
    label: "Pending Request Expiry",
    unit: "minutes",
    min: 5,
    max: 1440,
    description: "Time allowed for manual confirmation.",
  },
  {
    name: "maximumGuests",
    label: "Maximum Guests",
    unit: "guests",
    min: 1,
    max: 20,
    description: "Maximum guests per reservation.",
  },
];

function timeToMinutes(time) {
  const [hours, minutes] =
    time.split(":").map(Number);

  return hours * 60 + minutes;
}

function ToggleField({
  label,
  description,
  checked,
  onChange,
  disabled,
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-cream/30 p-4">
      <div>
        <p className="text-sm font-semibold text-espresso">
          {label}
        </p>

        <p className="mt-1 text-xs leading-relaxed text-muted">
          {description}
        </p>
      </div>

      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.checked)
        }
        className="h-5 w-5 shrink-0 accent-coffee"
      />
    </label>
  );
}

export default function ReservationSettingsModal({
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const submitRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSettings() {
      setLoading(true);
      setLoadError("");

      try {
        const data =
          await adminReservationService.getSettings({
            signal: controller.signal,
          });

        if (!controller.signal.aborted) {
          setForm({
            reservationEnabled:
              data.reservationEnabled,

            openingTime:
              data.openingTime.slice(0, 5),

            closingTime:
              data.closingTime.slice(0, 5),

            reservationDurationMinutes:
              data.reservationDurationMinutes,

            slotIntervalMinutes:
              data.slotIntervalMinutes,

            advanceBookingDays:
              data.advanceBookingDays,

            minimumAdvanceMinutes:
              data.minimumAdvanceMinutes,

            lateArrivalMinutes:
              data.lateArrivalMinutes,

            pendingExpiryMinutes:
              data.pendingExpiryMinutes,

            maximumGuests:
              data.maximumGuests,

            autoConfirm:
              data.autoConfirm,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setLoadError(
            getReservationError(
              err,
              "Unable to load reservation settings."
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadSettings();

    return () => controller.abort();
  }, [retry]);

  function updateField(name, value) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  function validateSettings() {
    if (!form.openingTime || !form.closingTime) {
      return "Opening and closing times are required.";
    }

    const opening =
      timeToMinutes(form.openingTime);

    const closing =
      timeToMinutes(form.closingTime);

    if (closing <= opening) {
      return "Closing time must be after opening time.";
    }

    for (const field of NUMBER_FIELDS) {
      const rawValue = form[field.name];
      const value = Number(rawValue);

      if (
        rawValue === "" ||
        rawValue === null ||
        !Number.isInteger(value) ||
        value < field.min ||
        value > field.max
      ) {
        return `${field.label} must be between ${field.min} and ${field.max}.`;
      }
    }

    const openingDuration = closing - opening;

    if (
      Number(form.reservationDurationMinutes) >
      openingDuration
    ) {
      return "Reservation duration cannot exceed opening hours.";
    }

    if (
      Number(form.slotIntervalMinutes) >
      openingDuration
    ) {
      return "Time slot interval cannot exceed opening hours.";
    }

    if (
      Number(form.lateArrivalMinutes) >=
      Number(form.reservationDurationMinutes)
    ) {
      return "Late arrival allowance must be shorter than reservation duration.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      saving ||
      !form ||
      submitRef.current
    ) {
      return;
    }

    const validationError = validateSettings();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      ...form,

      openingTime: `${form.openingTime}:00`,
      closingTime: `${form.closingTime}:00`,
    };

    NUMBER_FIELDS.forEach((field) => {
      payload[field.name] =
        Number(form[field.name]);
    });

    submitRef.current = true;
    setSaving(true);
    setError("");

    let updatedSettings;

    try {
      updatedSettings =
        await adminReservationService.updateSettings(
          payload
        );
    } catch (err) {
      setError(
        getReservationError(
          err,
          "Unable to update reservation settings."
        )
      );

      return;
    } finally {
      submitRef.current = false;
      setSaving(false);
    }

    onSaved?.(updatedSettings);
  }

  return (
    <AdminModal
      open
      title="Reservation Settings"
      description="Configure booking availability and reservation rules."
      size="lg"
      busy={saving}
      onClose={onClose}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-sm text-muted">
          <Loader2
            size={23}
            className="animate-spin"
          />
          Loading reservation settings...
        </div>
      ) : loadError ? (
        <div className="space-y-4 rounded-xl border border-danger/20 bg-danger/5 p-5">

          <p className="text-sm text-danger">
            {loadError}
          </p>

          <button
            type="button"
            onClick={() =>
              setRetry((previous) => previous + 1)
            }
            className="btn-secondary"
          >
            Try Again
          </button>

        </div>
      ) : form ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-7"
        >

          {/* General Settings */}

          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-espresso">
              <Settings2
                size={18}
                className="text-coffee"
              />
              General Settings
            </h3>

            <ToggleField
              label="Enable Reservations"
              description="Allow customers to create new table reservations."
              checked={form.reservationEnabled}
              disabled={saving}
              onChange={(value) =>
                updateField(
                  "reservationEnabled",
                  value
                )
              }
            />

            <ToggleField
              label="Automatic Confirmation"
              description="Automatically confirm new reservations instead of requiring manual admin approval."
              checked={form.autoConfirm}
              disabled={saving}
              onChange={(value) =>
                updateField("autoConfirm", value)
              }
            />

          </section>

          {/* Opening Hours */}

          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-espresso">
              <Clock3
                size={18}
                className="text-coffee"
              />
              Opening Hours
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              <div>
                <label
                  htmlFor="opening-time"
                  className="mb-2 block text-xs font-medium text-espresso"
                >
                  Opening Time
                </label>

                <input
                  id="opening-time"
                  type="time"
                  required
                  value={form.openingTime}
                  disabled={saving}
                  onChange={(event) =>
                    updateField(
                      "openingTime",
                      event.target.value
                    )
                  }
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="closing-time"
                  className="mb-2 block text-xs font-medium text-espresso"
                >
                  Closing Time
                </label>

                <input
                  id="closing-time"
                  type="time"
                  required
                  value={form.closingTime}
                  disabled={saving}
                  onChange={(event) =>
                    updateField(
                      "closingTime",
                      event.target.value
                    )
                  }
                  className="input-field"
                />
              </div>

            </div>

            <p className="text-xs text-muted">
              Time zone: Asia/Colombo (Sri Lanka)
            </p>
          </section>

          {/* Booking Rules */}

          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-espresso">
              <CalendarDays
                size={18}
                className="text-coffee"
              />
              Booking Rules
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">

              {NUMBER_FIELDS.map((field) => (
                <div key={field.name}>

                  <label
                    htmlFor={`setting-${field.name}`}
                    className="mb-2 block text-xs font-medium text-espresso"
                  >
                    {field.label}
                  </label>

                  <div className="relative">
                    <input
                      id={`setting-${field.name}`}
                      type="number"
                      min={field.min}
                      max={field.max}
                      step={1}
                      required
                      value={form[field.name]}
                      disabled={saving}
                      onChange={(event) =>
                        updateField(
                          field.name,
                          event.target.value
                        )
                      }
                      className="input-field pr-24"
                    />

                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted">
                      {field.unit}
                    </span>
                  </div>

                  <p className="mt-2 text-[11px] leading-relaxed text-muted">
                    {field.description}
                  </p>

                </div>
              ))}

            </div>
          </section>

          {/* Reservation Policy */}

          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-espresso">
              <ShieldCheck
                size={18}
                className="text-coffee"
              />
              Reservation Policy
            </h3>

            <div className="space-y-3 rounded-xl border border-border bg-cream/30 p-4">

              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-xs text-muted">
                  <Users size={16} />
                  Customer login
                </span>

                <span className="text-xs font-semibold text-coffee">
                  Required
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted">
                  Advance payment
                </span>

                <span className="text-xs font-semibold text-coffee">
                  Not Required
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted">
                  Table allocation
                </span>

                <span className="text-xs font-semibold text-coffee">
                  Automatic
                </span>
              </div>

            </div>
          </section>

          {/* Configuration Notice */}

          <div className="flex items-start gap-3 rounded-xl border border-caramel/30 bg-caramel/5 p-4 text-xs leading-relaxed text-coffee">
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            <p>
              Changes may affect future booking
              availability and reservation lifecycle
              rules. Existing reservations will not
              automatically be rescheduled.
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
              disabled={saving}
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary disabled:opacity-50"
            >
              {saving ? (
                <Loader2
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {saving
                ? "Saving..."
                : "Save Settings"}
            </button>

          </div>

        </form>
      ) : null}
    </AdminModal>
  );
}