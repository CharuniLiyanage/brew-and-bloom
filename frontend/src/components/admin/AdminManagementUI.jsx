
import { useState } from "react";

import {
  AlertCircle,
  ImageIcon,
  LoaderCircle,
  PackageOpen,
  RefreshCw,
} from "lucide-react";

import AdminModal from "./AdminModal";

export const formatPrice = (value) =>
  new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0));

export function errorMessage(error) {
  return typeof error.response?.data?.message === "string"
    ? error.response.data.message
    : "Something went wrong. Please try again.";
}

export const nameField = (maxLength = 100) => ({
  name: "name",
  label: "Name",
  required: true,
  maxLength,
  fullWidth: true,
});

export const descriptionField = (maxLength = 2000) => ({
  name: "description",
  label: "Description",
  type: "textarea",
  maxLength,
  fullWidth: true,
});

export const imageField = {
  name: "imageUrl",
  label: "Image URL",
  type: "url",
  maxLength: 2048,
  fullWidth: true,
  placeholder: "https://...",
};

export const orderField = {
  name: "displayOrder",
  label: "Display Order",
  type: "number",
  integer: true,
  required: true,
  min: 0,
  max: 2147483647,
  defaultValue: 0,
};

export const activeField = {
  name: "active",
  label: "Active",
  type: "checkbox",
  defaultValue: true,
};

export const availableField = {
  name: "available",
  label: "Available",
  type: "checkbox",
  defaultValue: true,
};

export const priceField = (
  name = "price",
  label = "Price (LKR)"
) => ({
  name,
  label,
  type: "number",
  required: true,
  money: true,
  min: 0,
  max: 99999999.99,
  defaultValue: 0,
});

export function StatusPill({
  value,
  positive = "Active",
  negative = "Inactive",
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap
        rounded-full px-2.5 py-1
        text-[10px] font-semibold
        ${
          value
            ? "bg-sage/25 text-success"
            : "bg-border/70 text-muted"
        }`}
    >
      {value ? positive : negative}
    </span>
  );
}

export function ActionButton({
  icon: Icon,
  children,
  onClick,
  disabled = false,
  danger = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center
        justify-center gap-1.5 rounded-lg
        border px-3 py-2 text-[11px]
        font-semibold transition disabled:opacity-40
        ${
          danger
            ? "border-danger/20 text-danger hover:bg-danger/10"
            : "border-border text-coffee hover:bg-cream"
        }`}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

export function EntityImage({
  src,
  alt,
  className = "h-24 w-full",
}) {
  const [failed, setFailed] = useState(null);

  return (
    <div
      className={`flex shrink-0 items-center
        justify-center overflow-hidden
        rounded-xl bg-cream ${className}`}
    >
      {src && failed !== src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <ImageIcon
          size={30}
          strokeWidth={1.5}
          className="text-coffee-light"
        />
      )}
    </div>
  );
}

export function LoadingState() {
  return (
    <div
      role="status"
      className="flex items-center justify-center
        gap-3 py-14 text-sm text-muted"
    >
      <LoaderCircle
        size={23}
        className="animate-spin"
      />
      Loading data...
    </div>
  );
}

export function EmptyState({
  title = "No records found",
  description = "Add a record or change your filters.",
}) {
  return (
    <div className="py-12 text-center">
      <PackageOpen
        size={38}
        strokeWidth={1.5}
        className="mx-auto mb-3 text-coffee-light"
      />

      <h3 className="text-sm font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-xs text-muted">
        {description}
      </p>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center
        gap-3 rounded-xl border border-danger/20
        bg-danger/5 p-4 text-xs text-danger"
    >
      <AlertCircle size={19} />

      <p className="flex-1">{message}</p>

      {onRetry && (
        <ActionButton
          icon={RefreshCw}
          onClick={onRetry}
        >
          Retry
        </ActionButton>
      )}
    </div>
  );
}

export function ConfirmAction({
  title = "Confirm Changes",
  message,
  onConfirm,
  onClose,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminModal
      open
      title={title}
      onClose={onClose}
      busy={busy}
      size="sm"
    >
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-muted">
          {message}
        </p>

        <ErrorBanner message={error} />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="btn-secondary"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="btn-primary"
          >
            {busy ? "Updating..." : "Confirm"}
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
