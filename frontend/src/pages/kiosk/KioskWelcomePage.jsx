import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Coffee,
  Armchair,
  Users,
  Wifi,
  Wrench,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  AlertCircle,
  X,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";
import useTableSessionStore from "../../store/tableSessionStore";

import GuestCountModal from "../../components/kiosk/GuestCountModal";

export default function KioskWelcomePage() {
  const navigate = useNavigate();

  const device = useDeviceStore(
    (state) => state.device
  );

  const {
    session,
    initialized,
    isLoading,
    isStarting,
    isCancelling,
    needsRefresh,
    error,
    initialize,
    startSession,
    cancelSession,
    clearError,
  } = useTableSessionStore();

  const [guestModalOpen, setGuestModalOpen] =
    useState(false);

  const [confirmCancel, setConfirmCancel] =
    useState(false);

  // Close outdated dialogs when session state changes.

  useEffect(() => {
    if (session?.open) {
      setGuestModalOpen(false);
    } else {
      setConfirmCancel(false);
    }
  }, [session?.id, session?.open]);

  if (!device) return null;

  const unavailable =
    !device.tableActive ||
    device.operationalStatus !== "OPERATIONAL";

  const hasSession = Boolean(session?.open);

  const canEnterMenu = Boolean(
    initialized &&
    hasSession &&
    session.status === "ACTIVE" &&
    session.deviceId === device.id &&
    session.tableId === device.tableId &&
    !unavailable &&
    !needsRefresh &&
    !isLoading &&
    !isStarting &&
    !isCancelling
  );

  async function handleStart(guestCount) {
    const result = await startSession(guestCount);

    if (result.success) {
      setGuestModalOpen(false);

      const current =
        useTableSessionStore.getState();

      const currentDevice =
        useDeviceStore.getState().device;

      if (
        current.session?.open &&
        current.session.status === "ACTIVE" &&
        current.session.deviceId === currentDevice?.id &&
        current.session.tableId === currentDevice?.tableId &&
        currentDevice?.tableActive &&
        currentDevice?.operationalStatus === "OPERATIONAL" &&
        !current.needsRefresh
      ) {
        navigate("/kiosk/menu", {
          replace: true,
        });
      }
    } else if (
      useTableSessionStore.getState().needsRefresh
    ) {
      setGuestModalOpen(false);
    }
  }

  async function handleCancel() {
    const result = await cancelSession();

    if (
      result.success ||
      useTableSessionStore.getState().needsRefresh
    ) {
      setConfirmCancel(false);
    }
  }

  function handleContinue() {
    if (canEnterMenu) {
      navigate("/kiosk/menu");
    }
  }

  function formatTime(value) {
    if (!value) return "—";

    return new Date(value).toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Colombo",
      }
    );
  }

  return (
    <div className="relative flex min-h-screen
                    flex-col items-center
                    justify-center overflow-hidden
                    bg-espresso p-6 text-center
                    text-soft-white">

      {/* Background Video */}

      <div className="absolute inset-0">

        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="h-full w-full object-cover
                     opacity-100"
        >
          <source
            src="/videos/coffee-preparation.mp4"
            type="video/mp4"
          />
        </video>

        <div className="absolute inset-0
                        bg-gradient-to-b
                        from-black/25
                        via-black/15
                        to-black/50" />
      </div>

      {/* Header */}

      <header className="absolute inset-x-0 top-0
                         z-10 flex flex-wrap
                         items-center justify-between
                         gap-4 p-6">

        <div className="flex items-center gap-3
                        drop-shadow-lg">

          <Coffee
            size={26}
            className="text-caramel"
          />

          <span className="font-semibold">
            Brew & Bloom
          </span>
        </div>

        <div className="flex items-center gap-2
                        rounded-full bg-black/30
                        px-4 py-2 text-xs
                        backdrop-blur-md">

          <Wifi size={15} className="text-sage" />

          Device Connected
        </div>
      </header>

      {/* Main Content */}

      <main className="relative z-10 w-full
                       max-w-2xl py-20">

        <Coffee
          size={75}
          strokeWidth={1.2}
          className="mx-auto text-caramel
                     drop-shadow-lg"
        />

        <p className="mt-8 text-xs uppercase
                      tracking-[0.3em] text-white
                      drop-shadow-lg">
          {hasSession
            ? "Your experience has begun"
            : "Your coffee journey begins here"}
        </p>

        <h1 className="mt-5 text-4xl font-semibold
                       leading-tight drop-shadow-xl
                       sm:text-6xl">

          {hasSession
            ? "Enjoy Your Time at"
            : "Welcome to"}

          <span className="block text-caramel">
            Brew & Bloom
          </span>
        </h1>

        <p className="mt-5 text-sm text-white
                      drop-shadow-lg">
          Every sip, a little happiness.
        </p>

        {/* Table Details */}

        <div className="mx-auto mt-9 max-w-md
                        rounded-3xl border
                        border-white/25 bg-black/25
                        p-6 backdrop-blur-md shadow-xl">

          <Armchair
            size={32}
            className="mx-auto text-caramel"
          />

          <h2 className="mt-4 text-xl font-semibold">
            {device.tableName}
          </h2>

          <p className="mt-2 text-sm text-caramel">
            Table {device.tableNumber}
          </p>

          <p className="mt-3 flex items-center
                        justify-center gap-2
                        text-xs text-white/90">

            <Users size={16} />

            {device.seatingCapacity}{" "}

            {device.seatingCapacity === 1
              ? "seat"
              : "seats"}
          </p>
        </div>

        {/* Error Feedback */}

        {error && !guestModalOpen && (
          <div
            role="alert"
            className="mx-auto mt-5 max-w-md
                       rounded-2xl bg-black/60
                       p-4 text-left backdrop-blur-md"
          >
            <div className="flex items-start gap-3">

              <AlertCircle
                size={20}
                className="shrink-0 text-caramel"
              />

              <p className="flex-1 text-xs
                            leading-relaxed">
                {error}
              </p>

              {!needsRefresh && (
                <button
                  type="button"
                  aria-label="Dismiss error"
                  onClick={clearError}
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Session Verification */}

        {!initialized || isLoading ? (

          <div className="mt-8 inline-flex
                          items-center gap-3
                          rounded-full bg-black/30
                          px-6 py-4 backdrop-blur-md">

            <Loader2
              size={20}
              className="animate-spin text-caramel"
            />

            <span className="text-sm">
              Preparing your table...
            </span>
          </div>

        ) : needsRefresh ? (

          <button
            type="button"
            onClick={initialize}
            className="mt-8 inline-flex
                       items-center gap-3
                       rounded-full bg-caramel
                       px-8 py-4 font-semibold
                       text-espresso"
          >
            <RefreshCw size={20} />

            Refresh Session
          </button>

        ) : hasSession ? (

          <section className="mx-auto mt-6 max-w-md
                              rounded-3xl border
                              border-white/20
                              bg-black/35 p-6
                              backdrop-blur-md">

            <div className="flex items-center
                            justify-center gap-2
                            text-sage">

              <CheckCircle2 size={22} />

              <span className="text-sm font-semibold">
                {session.status === "BILL_REQUESTED"
                  ? "Bill Requested"
                  : "Session Active"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2
                            gap-3">

              <div className="rounded-xl
                              bg-white/10 p-4">

                <Users
                  size={20}
                  className="mx-auto text-caramel"
                />

                <p className="mt-2 text-2xl
                              font-semibold">
                  {session.guestCount}
                </p>

                <p className="mt-1 text-xs
                              text-white/70">
                  {session.guestCount === 1
                    ? "Guest"
                    : "Guests"}
                </p>
              </div>

              <div className="rounded-xl
                              bg-white/10 p-4">

                <Clock3
                  size={20}
                  className="mx-auto text-caramel"
                />

                <p className="mt-2 text-xl
                              font-semibold">
                  {formatTime(session.startedAt)}
                </p>

                <p className="mt-1 text-xs
                              text-white/70">
                  Started At
                </p>
              </div>
            </div>

            <p className="mt-4 break-all text-[10px]
                          text-white/70">
              Session: {session.sessionNumber}
            </p>

            {/* Continue to Digital Menu */}

            {unavailable ? (

              <p className="mt-5 text-sm text-caramel">
                Please contact a member of staff.
              </p>

            ) : session.status === "ACTIVE" ? (

              <button
                type="button"
                disabled={!canEnterMenu}
                onClick={handleContinue}
                className="mt-6 flex min-h-14 w-full
                           items-center justify-center
                           gap-3 rounded-2xl bg-caramel
                           px-6 py-4 text-sm font-semibold
                           text-espresso shadow-lg
                           transition-all
                           hover:bg-[#D8A574]
                           disabled:cursor-not-allowed
                           disabled:opacity-50"
              >

                <Coffee size={22} />

                Continue to Menu

                <ArrowRight size={20} />

              </button>

            ) : (

              <div className="mt-5 rounded-xl
                              bg-white/10 p-4
                              text-sm text-white">

                Please wait for a member of staff
                to assist with your bill.

              </div>

            )}

            {/* Cancel Session */}

            {session.status === "ACTIVE" && (
              <button
                type="button"
                disabled={
                  isCancelling ||
                  isStarting ||
                  needsRefresh
                }
                onClick={() => {
                  clearError();
                  setConfirmCancel(true);
                }}
                className="mt-5 inline-flex
                           items-center gap-2
                           text-xs text-white/80
                           underline underline-offset-4
                           disabled:opacity-50"
              >
                <XCircle size={16} />

                Cancel Experience
              </button>
            )}
          </section>

        ) : unavailable ? (

          <div className="mx-auto mt-8 max-w-md
                          rounded-2xl bg-black/35
                          p-5 backdrop-blur-md">

            <Wrench
              size={25}
              className="mx-auto text-caramel"
            />

            <p className="mt-3 font-medium">
              Table Temporarily Unavailable
            </p>

            <p className="mt-2 text-xs text-white/80">
              Please contact a member of our staff.
            </p>
          </div>

        ) : (

          <button
            type="button"
            onClick={() => {
              clearError();
              setGuestModalOpen(true);
            }}
            disabled={isStarting}
            className="mt-9 inline-flex items-center
                       justify-center gap-4
                       rounded-full bg-caramel
                       px-9 py-5 text-sm font-semibold
                       text-espresso shadow-xl
                       transition-all
                       hover:-translate-y-1
                       hover:bg-[#D8A574]
                       disabled:opacity-50"
          >
            Start Your Experience

            <ArrowRight size={21} />
          </button>

        )}
      </main>

      {/* Footer */}

      <footer className="relative z-10 text-xs
                         text-white/80 drop-shadow-lg">

        Brew & Bloom · Smart Table Experience
      </footer>

      {/* Guest Selection */}

      {guestModalOpen && !hasSession && (
        <GuestCountModal
          capacity={device.seatingCapacity}
          tableNumber={device.tableNumber}
          isStarting={isStarting}
          error={error}
          disabled={needsRefresh || unavailable}
          onConfirm={handleStart}
          onClose={() => {
            if (!isStarting) {
              setGuestModalOpen(false);
            }
          }}
        />
      )}

      {/* Cancel Confirmation */}

      {confirmCancel && hasSession && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-title"
          className="fixed inset-0 z-50 flex
                     items-center justify-center
                     bg-black/60 p-5
                     backdrop-blur-md"
        >
          <div className="w-full max-w-md
                          rounded-3xl bg-soft-white
                          p-8 text-espresso
                          shadow-2xl">

            <XCircle
              size={42}
              className="mx-auto text-danger"
            />

            <h2
              id="cancel-title"
              className="mt-4 text-xl font-semibold"
            >
              Cancel Your Experience?
            </h2>

            <p className="mt-3 text-sm
                          leading-relaxed text-muted">

              Your current session will be cancelled
              and all items in your table cart will be
              removed. If this session is linked to a
              reservation, that reservation will also
              be cancelled.

            </p>

            {error && (
              <p
                role="alert"
                className="mt-4 text-xs text-danger"
              >
                {error}
              </p>
            )}

            <div className="mt-7 grid grid-cols-2
                            gap-3">

              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setConfirmCancel(false)}
                className="btn-secondary"
              >
                Keep Session
              </button>

              <button
                type="button"
                disabled={isCancelling || needsRefresh}
                onClick={handleCancel}
                className="rounded-xl bg-danger
                           px-4 py-3 text-xs
                           font-semibold text-white
                           disabled:opacity-50"
              >
                {isCancelling
                  ? "Cancelling..."
                  : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}