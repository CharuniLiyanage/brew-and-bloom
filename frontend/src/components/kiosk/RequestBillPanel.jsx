import {
  calculateEstimatedBill,
  formatMoney,
} from "../../utils/serviceCharge";

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ReceiptText,
  Loader2,
  CheckCircle2,
  Clock3,
  ShoppingBag,
  X,
} from "lucide-react";

import useKioskBillStore from "../../store/kioskBillStore";
import useKioskOrderStore from "../../store/kioskOrderStore";
import useKioskCartStore from "../../store/kioskCartStore";
import useTableSessionStore from "../../store/tableSessionStore";

export default function RequestBillPanel() {
  const navigate = useNavigate();
  const dialogRef = useRef(null);

  const [open, setOpen] = useState(false);

  const session = useTableSessionStore(
    (state) => state.session
  );

  const {
    orders,
    hasLoaded: ordersLoaded,
    isPlacing,
    pendingRequest,
  } = useKioskOrderStore();

  const {
    cart,
    hasLoaded: cartLoaded,
    isLoading: cartLoading,
    isMutating,
    needsRefresh,
  } = useKioskCartStore();

  const {
    isRequesting,
    error,
    requestBill,
    clearError,
  } = useKioskBillStore();

  const validOrders = orders.filter(
    (order) => order.status !== "CANCELLED"
  );

  const allServed =
    validOrders.length > 0 &&
    validOrders.every(
      (order) => order.status === "SERVED"
    );

  const cartEmpty =
    cartLoaded &&
    !needsRefresh &&
    !cartLoading &&
    !isMutating &&
    cart.items.length === 0;

  const canRequest =
    session?.status === "ACTIVE" &&
    ordersLoaded &&
    allServed &&
    cartEmpty &&
    !isPlacing &&
    !pendingRequest &&
    !isRequesting;

  const total = validOrders.reduce(
    (sum, order) => sum + Number(order.totalAmount),
    0
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const estimate = calculateEstimatedBill(total);

  async function handleConfirm() {
    const result = await requestBill();

    if (result.success) {
      setOpen(false);
      navigate("/kiosk/bill", { replace: true });
    }
  }

  if (session?.status === "BILL_REQUESTED") {
    return (
      <Link
        to="/kiosk/bill"
        className="mt-5 flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#C68E58] px-5 font-semibold text-[#2D1B14]"
      >
        <ReceiptText size={22} />
        View Your Bill
      </Link>
    );
  }

  return (
    <div className="mt-6 border-t border-white/15 pt-6">
      <div className="space-y-3 text-sm text-white/80">
        <div className="flex items-center gap-3">
          {allServed ? (
            <CheckCircle2
              size={19}
              className="text-[#9CAF88]"
            />
          ) : (
            <Clock3 size={19} />
          )}

          {allServed
            ? "All orders have been served"
            : "Waiting for all orders to be served"}
        </div>

        <div className="flex items-center gap-3">
          {cartEmpty ? (
            <CheckCircle2
              size={19}
              className="text-[#9CAF88]"
            />
          ) : (
            <ShoppingBag size={19} />
          )}

          {cartEmpty
            ? "Your cart is empty"
            : "Complete or clear your cart first"}
        </div>
      </div>

      <button
        type="button"
        disabled={!canRequest}
        onClick={() => {
          clearError();
          setOpen(true);
        }}
        className="mt-5 flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#FFFCF8] px-5 font-semibold text-[#2D1B14] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ReceiptText size={22} />
        Request Bill
      </button>

      {error && !open && (
        <p role="alert" className="mt-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <dialog
        ref={dialogRef}
        onCancel={(event) => {
          event.preventDefault();

          if (!isRequesting) {
            setOpen(false);
          }
        }}
        className="m-auto w-[90%] max-w-md rounded-3xl bg-[#FFFCF8] p-7 text-[#2D1B14] shadow-2xl backdrop:bg-black/50"
      >
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Close"
            disabled={isRequesting}
            onClick={() => setOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5EFE6]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F5EFE6]">
          <ReceiptText
            size={38}
            className="text-[#6F4E37]"
          />
        </div>

        <h2 className="mt-5 text-center text-2xl font-semibold">
          Ready for your bill?
        </h2>

        <p className="mt-3 text-center text-sm leading-relaxed text-[#6F4E37]">
          Once you request your bill, you will no longer
          be able to place additional orders.
        </p>

        <div className="my-6 space-y-4 rounded-2xl bg-[#F5EFE6] p-5">
          <div className="flex justify-between gap-3 text-sm">
            <span>Order subtotal</span>
            <strong>{formatMoney(estimate.subtotal)}</strong>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span>Service charge (5%)</span>
            <strong>{formatMoney(estimate.serviceCharge)}</strong>
          </div>

          <p className="text-xs text-[#A67B5B]">
            Maximum service charge: LKR 250.00.
          </p>

          <div className="flex flex-wrap justify-between gap-3 border-t border-[#6F4E37]/15 pt-4">
            <span className="font-medium">Estimated bill</span>

            <strong className="text-xl">
              {formatMoney(estimate.totalAmount)}
            </strong>
          </div>

          <p className="text-xs text-[#A67B5B]">
            Your final bill will be confirmed by our system.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={!canRequest}
          onClick={handleConfirm}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#6F4E37] font-semibold text-white disabled:opacity-50"
        >
          {isRequesting && (
            <Loader2 size={20} className="animate-spin" />
          )}

          {isRequesting
            ? "Requesting Bill..."
            : "Confirm Bill Request"}
        </button>

        <button
          type="button"
          disabled={isRequesting}
          onClick={() => setOpen(false)}
          className="mt-3 min-h-12 w-full rounded-xl border border-[#6F4E37]/20 font-medium text-[#6F4E37]"
        >
          Not Yet
        </button>
      </dialog>
    </div>
  );
}