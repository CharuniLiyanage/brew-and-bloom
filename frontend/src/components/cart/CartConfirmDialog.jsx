import { useEffect, useRef } from "react";

import {
  LoaderCircle,
  Trash2,
  X,
} from "lucide-react";

export default function CartConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  isProcessing = false,
  error = "",
  onConfirm,
  onClose,
}) {
  const dialogRef = useRef(null);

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

  function handleCancel(event) {
    event.preventDefault();

    if (!isProcessing) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="cart-confirm-title"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-border bg-soft-white p-0 text-espresso shadow-premium backdrop:bg-espresso/60 backdrop:backdrop-blur-sm"
    >

      <div className="p-6 md:p-8">

        <div className="flex justify-end">

          <button
            type="button"
            aria-label="Close confirmation"
            disabled={isProcessing}
            onClick={onClose}
            className="rounded-full p-2 text-muted hover:bg-cream disabled:opacity-40"
          >

            <X size={20} />

          </button>

        </div>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-danger/10 text-danger">

          <Trash2 size={29} />

        </div>

        <h2
          id="cart-confirm-title"
          className="mt-5 text-center text-xl font-semibold text-espresso"
        >

          {title}

        </h2>

        <p className="mt-3 text-center text-sm leading-relaxed text-muted">

          {message}

        </p>

        {error && (

          <p
            role="alert"
            className="mt-4 rounded-xl bg-danger/5 p-3 text-xs text-danger"
          >

            {error}

          </p>

        )}

        <div className="mt-7 grid grid-cols-2 gap-3">

          <button
            type="button"
            autoFocus
            disabled={isProcessing}
            onClick={onClose}
            className="btn-secondary disabled:cursor-not-allowed"
          >

            Cancel

          </button>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onConfirm}
            className="flex items-center justify-center gap-2 rounded-full bg-danger px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {isProcessing && (

              <LoaderCircle
                size={16}
                className="animate-spin"
              />

            )}

            {isProcessing
              ? "Processing..."
              : confirmLabel}

          </button>

        </div>

      </div>

    </dialog>
  );
}