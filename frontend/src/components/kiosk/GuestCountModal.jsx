import { useEffect, useRef, useState } from "react";

import {
  Users,
  UserRound,
  ArrowRight,
  X,
  Loader2,
  Coffee,
  AlertCircle,
} from "lucide-react";

export default function GuestCountModal({
  capacity,
  tableNumber,
  onClose,
  onConfirm,
  isStarting,
  error,
  disabled,
}) {
  const dialogRef = useRef(null);

  const [guestCount, setGuestCount] = useState(1);

  const safeCapacity = Math.min(
    20,
    Math.max(1, Number(capacity) || 1)
  );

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

  async function handleSubmit(event) {
    event.preventDefault();

    if (isStarting || disabled) return;

    await onConfirm(guestCount);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="guest-count-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!isStarting) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto
                 max-h-[90dvh] w-[calc(100%-2rem)]
                 max-w-lg overflow-y-auto
                 rounded-[2rem] bg-soft-white
                 p-0 text-espresso shadow-2xl
                 backdrop:bg-black/50
                 backdrop:backdrop-blur-md"
    >
      <form onSubmit={handleSubmit}>

        <div className="relative bg-espresso
                        px-8 py-8 text-center
                        text-soft-white">

          <button
            type="button"
            aria-label="Close guest selection"
            onClick={onClose}
            disabled={isStarting}
            className="absolute right-4 top-4
                       rounded-full bg-white/10 p-2"
          >
            <X size={20} />
          </button>

          <Coffee
            size={40}
            className="mx-auto text-caramel"
            strokeWidth={1.5}
          />

          <p className="mt-3 text-xs uppercase
                        tracking-[0.25em]
                        text-caramel">
            Table {tableNumber}
          </p>

          <h2
            id="guest-count-title"
            className="mt-3 text-2xl font-semibold"
          >
            How many guests?
          </h2>

          <p className="mt-2 text-xs text-white/70">
            Let's prepare your coffee experience.
          </p>
        </div>

        <div className="p-6 sm:p-8">

          <div className="mb-5 flex items-center
                          justify-center gap-2
                          text-sm text-muted">

            <Users size={18} />

            Table capacity: {safeCapacity}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2
                         rounded-xl bg-danger/10
                         p-4 text-xs text-danger"
            >
              <AlertCircle
                size={18}
                className="shrink-0"
              />

              {error}
            </div>
          )}

          <div className="grid grid-cols-3
                          gap-3 sm:grid-cols-4">

            {Array.from(
              { length: safeCapacity },
              (_, index) => index + 1
            ).map((count) => (
              <button
                key={count}
                type="button"
                disabled={isStarting || disabled}
                aria-pressed={guestCount === count}
                onClick={() => setGuestCount(count)}
                className={`flex min-h-24 flex-col
                  items-center justify-center gap-2
                  rounded-2xl border p-3
                  transition-all ${
                    guestCount === count
                      ? "border-coffee bg-coffee text-white shadow-lg"
                      : "border-border bg-cream text-coffee hover:border-coffee"
                  }`}
              >
                {count === 1 ? (
                  <UserRound size={22} />
                ) : (
                  <Users size={22} />
                )}

                <span className="text-xl font-semibold">
                  {count}
                </span>

                <span className="text-[10px]">
                  {count === 1 ? "Guest" : "Guests"}
                </span>
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isStarting || disabled}
            className="btn-primary mt-7 flex w-full
                       items-center justify-center
                       gap-3 py-4"
          >
            {isStarting ? (
              <>
                <Loader2
                  size={20}
                  className="animate-spin"
                />
                Preparing Your Table...
              </>
            ) : (
              <>
                Begin Experience
                <ArrowRight size={20} />
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isStarting}
            onClick={onClose}
            className="mt-4 w-full py-2
                       text-xs text-muted"
          >
            Go Back
          </button>
        </div>
      </form>
    </dialog>
  );
}