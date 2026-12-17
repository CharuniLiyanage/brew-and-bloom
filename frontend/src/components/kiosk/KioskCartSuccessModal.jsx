import { useEffect, useRef, useId } from "react";
import { useNavigate } from "react-router-dom";

import {
  CheckCircle2,
  ShoppingBag,
  Coffee,
  ArrowRight,
} from "lucide-react";

export default function KioskCartSuccessModal({
  open,
  onClose,
  totalQuantity = 0,
}) {
  const dialogRef = useRef(null);
  const navigate = useNavigate();
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !open) return;

    const previousOverflow =
      document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;
    };
  }, [open]);

  function handleNavigation(path) {
    onClose?.();
    navigate(path);
  }

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-32px)] max-w-md
        max-h-[90dvh] overflow-y-auto
        rounded-[28px] border border-[#E8DED2]
        bg-[#FFFCF8] p-0
        text-[#2D1B14] shadow-2xl
        backdrop:bg-[#2D1B14]/60
        backdrop:backdrop-blur-sm
      "
    >
      <div className="p-6 text-center sm:p-8">

        <div
          className="
            mx-auto mb-5 flex h-20 w-20
            items-center justify-center
            rounded-full bg-[#9CAF88]/20
            text-[#638054]
          "
        >
          <CheckCircle2 size={42} />
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C68E58]">
          Brew & Bloom
        </p>

        <h2
          id={titleId}
          className="text-2xl font-semibold"
        >
          Added to your cart!
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#6F4E37]">
          Your perfect coffee experience is
          one step closer.
        </p>

        <div
          className="
            my-6 flex items-center justify-between
            rounded-2xl bg-[#F5EFE6] p-4
          "
        >
          <div className="flex items-center gap-3">
            <ShoppingBag
              size={22}
              className="text-[#6F4E37]"
            />

            <span className="text-sm font-medium">
              Your table cart
            </span>
          </div>

          <span
            className="
              rounded-full bg-[#6F4E37]
              px-3 py-1.5 text-xs
              font-semibold text-white
            "
          >
            {totalQuantity}{" "}
            {totalQuantity === 1 ? "item" : "items"}
          </span>
        </div>

        <button
          type="button"
          autoFocus
          onClick={() =>
            handleNavigation("/kiosk/cart")
          }
          className="
            flex min-h-14 w-full
            items-center justify-center gap-3
            rounded-2xl bg-[#6F4E37]
            px-5 py-4 text-sm
            font-semibold text-white
            transition-colors
            hover:bg-[#4B3023]
            active:scale-[0.98]
            motion-reduce:transform-none
          "
        >
          <ShoppingBag size={20} />

          View My Cart

          <ArrowRight size={18} />
        </button>

        <button
          type="button"
          onClick={() =>
            handleNavigation("/kiosk/menu")
          }
          className="
            mt-3 flex min-h-14 w-full
            items-center justify-center gap-3
            rounded-2xl border border-[#C68E58]
            px-5 py-4 text-sm font-semibold
            text-[#6F4E37]
            transition-colors
            hover:bg-[#F5EFE6]
            active:scale-[0.98]
            motion-reduce:transform-none
          "
        >
          <Coffee size={20} />

          Continue Ordering
        </button>

        <p className="mt-6 text-xs text-[#A67B5B]">
          Every sip, a little happiness.
        </p>

      </div>
    </dialog>
  );
}