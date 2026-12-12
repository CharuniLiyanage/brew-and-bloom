
import { useState } from "react";

import {
  Save,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import AdminModal from "./AdminModal";
import ImageUploadField from "./ImageUploadField";

function validHttps(value) {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export default function AdminEntityForm({
  title,
  description,
  fields,
  initialValues = {},
  onSubmit,
  onClose,
  validate,
  imageType = "PRODUCT",
}) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      fields.map((field) => [
        field.name,
        initialValues[field.name] ??
          field.defaultValue ??
          (field.type === "checkbox" ? false : ""),
      ])
    )
  );

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const busy = saving || uploading;

  const changeValue = (name, value) => {
    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));

    setServerError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (busy) return;

    const nextErrors = {};
    const payload = {};

    fields.forEach((field) => {
      const raw = values[field.name];

      if (field.type === "checkbox") {
        payload[field.name] = Boolean(raw);
        return;
      }

      const value = String(raw ?? "").trim();

      if (!value) {
        if (field.required) {
          nextErrors[field.name] =
            `${field.label} is required.`;
        }

        payload[field.name] = null;
        return;
      }

      if (
        field.maxLength &&
        value.length > field.maxLength
      ) {
        nextErrors[field.name] =
          `Maximum ${field.maxLength} characters allowed.`;
      }

      if (field.type === "number") {
        const number = Number(value);

        if (
          !Number.isFinite(number) ||
          (field.min !== undefined &&
            number < field.min) ||
          (field.max !== undefined &&
            number > field.max)
        ) {
          nextErrors[field.name] =
            "Enter a valid number within the allowed range.";
        }

        if (
          field.integer &&
          !Number.isInteger(number)
        ) {
          nextErrors[field.name] =
            "Enter a whole number.";
        }

        if (
          field.money &&
          !/^\d+(\.\d{1,2})?$/.test(value)
        ) {
          nextErrors[field.name] =
            "Use a valid price with up to two decimal places.";
        }

        payload[field.name] = number;
      } else {
        payload[field.name] = value;
      }

      if (
        field.type === "url" &&
        !validHttps(value)
      ) {
        nextErrors[field.name] =
          "Enter a valid HTTPS URL.";
      }
    });

    Object.assign(
      nextErrors,
      validate?.(payload) || {}
    );

    setErrors(nextErrors);
    setServerError("");

    if (Object.values(nextErrors).some(Boolean)) return;

    setSaving(true);

    try {
      await onSubmit(payload);
      onClose();
    } catch (error) {
      const response = error.response?.data;

      if (
        response?.validationErrors &&
        typeof response.validationErrors === "object"
      ) {
        setErrors(response.validationErrors);
      }

      setServerError(
        typeof response?.message === "string"
          ? response.message
          : "Unable to save changes. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal
      open
      title={title}
      description={description}
      onClose={onClose}
      busy={busy}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate>

        {serverError && (
          <div
            role="alert"
            className="mb-5 flex gap-2 rounded-xl
              bg-danger/10 p-4 text-xs text-danger"
          >
            <AlertCircle size={18} className="shrink-0" />
            {serverError}
          </div>
        )}

        <fieldset
          disabled={saving}
          className="grid grid-cols-1 gap-5
            sm:grid-cols-2 disabled:opacity-70"
        >
          {fields.map((field) => {
            const id = `entity-field-${field.name}`;

            const inputProps = {
              id,
              value: values[field.name] ?? "",
              disabled: field.disabled || busy,
              required: field.required,
              maxLength: field.maxLength,
              placeholder: field.placeholder,
              "aria-invalid": Boolean(errors[field.name]),
              onChange: (event) =>
                changeValue(
                  field.name,
                  event.target.value
                ),
              className: `input-field ${
                errors[field.name]
                  ? "border-danger"
                  : ""
              }`,
            };

            return (
              <div
                key={field.name}
                className={
                  field.fullWidth
                    ? "sm:col-span-2"
                    : ""
                }
              >
                {field.type === "checkbox" ? (
                  <label
                    className="flex h-full cursor-pointer
                      items-center justify-between gap-3
                      rounded-xl border border-border
                      bg-cream/40 p-4"
                  >
                    <div>
                      <span className="text-xs font-semibold">
                        {field.label}
                      </span>

                      {field.help && (
                        <p className="mt-1 text-[10px] text-muted">
                          {field.help}
                        </p>
                      )}
                    </div>

                    <input
                      type="checkbox"
                      checked={Boolean(values[field.name])}
                      disabled={field.disabled || busy}
                      onChange={(event) =>
                        changeValue(
                          field.name,
                          event.target.checked
                        )
                      }
                      className="h-5 w-5 shrink-0 accent-coffee"
                    />
                  </label>
                ) : (
                  <>
                    <label
                      htmlFor={
                        field.type === "url"
                          ? undefined
                          : id
                      }
                      className="mb-2 block text-xs
                        font-semibold text-espresso"
                    >
                      {field.label}

                      {field.required && (
                        <span className="ml-1 text-danger">
                          *
                        </span>
                      )}
                    </label>

                    {field.type === "url" ? (
                      <ImageUploadField
                        value={values[field.name] || ""}
                        imageType={imageType}
                        disabled={saving || field.disabled}
                        onChange={(value) =>
                          changeValue(field.name, value)
                        }
                        onUploadingChange={setUploading}
                      />
                    ) : field.type === "select" ? (
                      <select {...inputProps}>
                        <option value="">
                          Select {field.label.toLowerCase()}
                        </option>

                        {(field.options || []).map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                            disabled={option.disabled}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "textarea" ? (
                      <textarea
                        {...inputProps}
                        rows={4}
                      />
                    ) : (
                      <input
                        {...inputProps}
                        type={field.type || "text"}
                        min={field.min}
                        max={field.max}
                        step={
                          field.integer
                            ? 1
                            : field.money
                              ? "0.01"
                              : undefined
                        }
                      />
                    )}

                    {field.help && (
                      <p className="mt-2 text-[10px] text-muted">
                        {field.help}
                      </p>
                    )}
                  </>
                )}

                {errors[field.name] && (
                  <p
                    role="alert"
                    className="mt-2 text-xs text-danger"
                  >
                    {errors[field.name]}
                  </p>
                )}
              </div>
            );
          })}
        </fieldset>

        <div
          className="mt-6 flex flex-col-reverse gap-3
            border-t border-border pt-5
            sm:flex-row sm:justify-end"
        >
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={busy}
            className="btn-primary"
          >
            {busy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {uploading
              ? "Uploading Image..."
              : saving
                ? "Saving..."
                : "Save Changes"}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
