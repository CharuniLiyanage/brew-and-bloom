import { useEffect, useRef } from "react";

import {
  ShoppingBag,
  Loader2,
  AlertCircle,
  Info,
} from "lucide-react";

import {
  SERVICE_CHARGE_NOTICE,
  formatMoney,
} from "../../utils/serviceCharge";

export default function OrderConfirmationModal({
  open,
  cart,
  isPlacing,
  error,
  pendingRequest,
  onClose,
  onConfirm,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const total =
    pendingRequest?.expectedTotal ?? cart.subtotal;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();

        if (!isPlacing) {
          onClose();
        }
      }}
      className="m-auto w-[calc(100%-32px)] max-w-md rounded-3xl bg-[#FFFCF8] p-6 text-[#2D1B14] shadow-2xl backdrop:bg-black/60 sm:p-8"
    >
      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#E7D8C8]">
        <ShoppingBag
          size={34}
          className="text-[#6F4E37]"
        />
      </div>

      <h2 className="text-center text-2xl font-semibold">
        {pendingRequest
          ? "Confirm Your Order"
          : "Ready to order?"}
      </h2>

      <p className="mt-3 text-center text-sm leading-relaxed text-[#6F4E37]">
        Your order will be sent directly to our cafe team.
      </p>

      <div className="my-6 space-y-3 rounded-2xl bg-[#F5EFE6] p-5">
        {!pendingRequest && (
          <div className="flex justify-between text-sm">
            <span>Total items</span>
            <strong>{cart.totalQuantity}</strong>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <span>Order subtotal</span>

          <strong className="text-xl">
            {formatMoney(total)}
          </strong>
        </div>

        <p className="text-xs text-[#A67B5B]">
          Excludes final table service charge.
        </p>
      </div>

      <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#C68E58]/20 bg-[#E7D8C8]/30 p-4">
        <Info
          size={20}
          className="shrink-0 text-[#6F4E37]"
        />

        <div>
          <p className="text-xs font-semibold text-[#6F4E37]">
            Service Charge
          </p>

          <p className="mt-1 text-xs leading-relaxed text-[#6F4E37]">
            {SERVICE_CHARGE_NOTICE}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800"
        >
          <AlertCircle
            size={19}
            className="shrink-0"
          />

          {error}
        </div>
      )}

      <button
        type="button"
        disabled={isPlacing}
        onClick={onConfirm}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#6F4E37] px-4 font-semibold text-white disabled:opacity-60"
      >
        {isPlacing && (
          <Loader2
            size={20}
            className="animate-spin"
          />
        )}

        {isPlacing
          ? "Confirming..."
          : pendingRequest
            ? "Retry Order"
            : "Confirm Order"}
      </button>

      <button
        type="button"
        disabled={isPlacing}
        onClick={onClose}
        className="mt-3 min-h-12 w-full rounded-xl text-sm font-medium text-[#6F4E37] disabled:opacity-50"
      >
        {pendingRequest
          ? "Close"
          : "Back to Cart"}
      </button>
    </dialog>
  );
}