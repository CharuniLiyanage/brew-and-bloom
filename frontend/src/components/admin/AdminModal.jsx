
import {
  useEffect,
  useId,
  useRef,
} from "react";

import { X } from "lucide-react";

export default function AdminModal({
  open,
  title,
  description,
  onClose,
  busy = false,
  size = "md",
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  const sizes = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !open) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, [open]);

  const handleClose = () => {
    if (!busy) {
      onClose?.();
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    handleClose();
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={
        description ? descriptionId : undefined
      }
      aria-busy={busy}
      onCancel={handleCancel}
      className={`fixed inset-0 m-auto
        max-h-[90dvh] w-[calc(100%-2rem)]
        overflow-y-auto rounded-2xl
        border border-border bg-soft-white
        p-0 text-espresso shadow-premium
        backdrop:bg-espresso/60
        backdrop:backdrop-blur-sm
        ${sizes[size] || sizes.md}`}
    >
      {/* Modal Header */}
      <header
        className="sticky top-0 z-10 flex
          items-start justify-between gap-4
          border-b border-border bg-soft-white
          px-5 py-5 sm:px-6"
      >
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-xl font-semibold
              tracking-tight text-espresso"
          >
            {title}
          </h2>

          {description && (
            <p
              id={descriptionId}
              className="mt-2 text-xs leading-relaxed
                text-muted"
            >
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleClose}
          disabled={busy}
          aria-label="Close dialog"
          className="flex h-9 w-9 shrink-0
            items-center justify-center rounded-lg
            bg-cream text-coffee transition
            hover:bg-border disabled:opacity-40"
        >
          <X size={20} />
        </button>
      </header>

      {/* Modal Content */}
      <div className="p-5 sm:p-6">
        {children}
      </div>
    </dialog>
  );
}
