import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
  LoaderCircle,
} from "lucide-react";

const variants = {
  success: {
    icon: CheckCircle2,
    title: "Success",
    border: "border-[#D4E4CC]",
    iconStyle: "bg-[#EDF4E9] text-[#527A46]",
    titleStyle: "text-[#416337]",
  },
  error: {
    icon: AlertCircle,
    title: "Something went wrong",
    border: "border-[#F0CECE]",
    iconStyle: "bg-[#FBEDED] text-[#B74747]",
    titleStyle: "text-[#A13737]",
  },
  warning: {
    icon: AlertTriangle,
    title: "Please note",
    border: "border-[#EAD9B7]",
    iconStyle: "bg-[#FFF4DF] text-[#946018]",
    titleStyle: "text-[#805416]",
  },
  info: {
    icon: Info,
    title: "Information",
    border: "border-border",
    iconStyle: "bg-cream text-coffee",
    titleStyle: "text-coffee",
  },
};

export default function Notification({
  type = "info",
  title,
  message,
  onDismiss,
  actionLabel,
  onAction,
  isProcessing = false,
  className = "",
}) {
  if (!message) return null;

  const variant = variants[type] || variants.info;
  const Icon = variant.icon;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`
        rounded-2xl border bg-soft-white
        p-4 shadow-card
        ${variant.border}
        ${className}
      `}
    >
      <div className="flex items-start gap-3">
        <div
          className={`
            flex h-11 w-11 shrink-0
            items-center justify-center rounded-xl
            ${variant.iconStyle}
          `}
        >
          <Icon size={23} aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className={`
              text-sm font-semibold
              ${variant.titleStyle}
            `}
          >
            {title || variant.title}
          </h3>

          <p className="mt-1 break-words text-sm leading-relaxed text-muted">
            {message}
          </p>

          {actionLabel &&
            typeof onAction === "function" && (
              <button
                type="button"
                onClick={onAction}
                disabled={isProcessing}
                className="mt-3 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cream px-4 py-2 text-sm font-semibold text-coffee transition hover:bg-border disabled:opacity-50"
              >
                {isProcessing && (
                  <LoaderCircle
                    size={17}
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                )}

                {actionLabel}
              </button>
            )}
        </div>

        {typeof onDismiss === "function" && (
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={onDismiss}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-cream hover:text-coffee"
          >
            <X size={19} />
          </button>
        )}
      </div>
    </div>
  );
}