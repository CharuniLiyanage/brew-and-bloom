import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  CheckCircle2,
  ClipboardList,
  Coffee,
} from "lucide-react";

export default function OrderSuccessModal({
  order,
  onClose,
}) {
  const dialogRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (order && !dialog.open) {
      dialog.showModal();
    } else if (!order && dialog.open) {
      dialog.close();
    }
  }, [order]);

  function goTo(path) {
    onClose();
    navigate(path);
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        goTo("/kiosk/orders");
      }}
      className="m-auto w-[calc(100%-32px)] max-w-md rounded-3xl bg-[#FFFCF8] p-8 text-center shadow-2xl backdrop:bg-black/60"
    >
      <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#9CAF88]/20">
        <CheckCircle2
          size={52}
          className="text-[#55764B]"
        />
      </div>

      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C68E58]">
        Thank you
      </p>

      <h2 className="mt-3 text-2xl font-semibold text-[#2D1B14]">
        Order Placed!
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-[#6F4E37]">
        Your order has been received. Our team will
        take care of the rest.
      </p>

      <div className="my-6 rounded-2xl bg-[#F5EFE6] p-4">
        <p className="text-xs text-[#A67B5B]">
          Order reference
        </p>

        <p className="mt-2 font-semibold text-[#2D1B14]">
          #{order?.orderNumber?.slice(-8)}
        </p>
      </div>

      <button
        onClick={() => goTo("/kiosk/orders")}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#6F4E37] font-semibold text-white"
      >
        <ClipboardList size={20} />
        Track My Order
      </button>

      <button
        onClick={() => goTo("/kiosk/menu")}
        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#6F4E37]/20 text-sm font-medium text-[#6F4E37]"
      >
        <Coffee size={19} />
        Explore More
      </button>
    </dialog>
  );
}