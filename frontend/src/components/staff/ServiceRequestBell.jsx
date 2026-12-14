
import {
  useCallback,
  useState,
} from "react";

import {
  Bell,
  BellRing,
  AlertCircle,
  Volume2,
  VolumeX,
  PlayCircle,
  Loader2,
  X,
} from "lucide-react";

import useAuthStore from "../../store/authStore";

import useStaffServiceRequests from "../../hooks/useStaffServiceRequests";

import useServiceBellSound from "../../hooks/useServiceBellSound";

import ServiceRequestPanel from "./ServiceRequestPanel";

// ==========================================
// AUTHORIZED STAFF ROLES
// ==========================================

const STAFF_ROLES = [
  "ADMIN",
  "CASHIER",
  "BARISTA",
  "WAITER",
];

// ==========================================
// ACTIVE SERVICE REQUEST BELL
// ==========================================

function ActiveServiceRequestBell({
  accessToken,
}) {
  const [isOpen, setIsOpen] =
    useState(false);

  const [
    isSoundSettingsOpen,
    setIsSoundSettingsOpen,
  ] = useState(false);

  // ==========================================
  // SERVICE REQUEST MANAGEMENT
  // ==========================================

  const serviceRequests =
    useStaffServiceRequests(accessToken);

  const {
    requests,
    pendingCount,
    acceptedCount,
    isLoading,
    needsRefresh,
  } = serviceRequests;

  // ==========================================
  // SOUND MANAGEMENT
  // ==========================================

  const {
    soundEnabled,
    audioReady,
    soundError,
    isUnlocking,
    toggleSound,
    testSound,
  } = useServiceBellSound({
    requests,
    isLoading,
    needsRefresh,
  });

  const hasPending =
    pendingCount > 0;

  const hasActive =
    pendingCount + acceptedCount > 0;

  const isSoundActive =
    soundEnabled && audioReady;

  const closePanel = useCallback(() => {
    setIsOpen(false);
  }, []);

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <>
      <div className="relative flex items-center gap-2">

        {/* ================================ */}
        {/* SOUND SETTINGS BUTTON */}
        {/* ================================ */}

        <button
          type="button"
          aria-label="Notification sound settings"
          aria-expanded={isSoundSettingsOpen}
          title={
            isSoundActive
              ? "Notification sound enabled"
              : "Enable notification sound"
          }
          onClick={() =>
            setIsSoundSettingsOpen(
              (previous) => !previous
            )
          }
          className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
            isSoundActive
              ? "border-[#C68E58]/30 bg-[#C68E58]/15 text-[#C68E58] hover:bg-[#C68E58]/25"
              : "border-white/10 bg-white/10 text-white/60 hover:bg-white/20"
          }`}
        >
          {isSoundActive ? (
            <Volume2 size={22} />
          ) : (
            <VolumeX size={22} />
          )}

          {soundEnabled && !audioReady && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
              !
            </span>
          )}
        </button>

        {/* ================================ */}
        {/* NOTIFICATION BELL */}
        {/* ================================ */}

        <button
          type="button"
          aria-label={`Service requests: ${pendingCount} pending, ${acceptedCount} accepted${
            needsRefresh
              ? ", refresh required"
              : ""
          }`}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          title="Customer Service Requests"
          onClick={() => {
            setIsSoundSettingsOpen(false);
            setIsOpen(true);
          }}
          className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
            hasPending
              ? "border-[#C68E58]/50 bg-[#C68E58]/20 text-[#C68E58] hover:bg-[#C68E58]/30"
              : "border-white/10 bg-white/10 text-white hover:bg-white/20"
          }`}
        >
          {hasPending ? (
            <BellRing
              size={23}
              className="animate-pulse"
            />
          ) : (
            <Bell size={23} />
          )}

          {/* Pending count */}

          {hasPending && (
            <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#2D1B14] bg-red-500 px-1 text-[10px] font-bold text-white">
              {pendingCount > 99
                ? "99+"
                : pendingCount}
            </span>
          )}

          {/* Accepted request indicator */}

          {!hasPending && hasActive && (
            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-blue-400" />
          )}

          {/* API connection error */}

          {needsRefresh && (
            <span className="absolute -bottom-1 -right-1 rounded-full bg-[#2D1B14] p-0.5 text-amber-400">
              <AlertCircle size={15} />
            </span>
          )}
        </button>

        {/* ================================ */}
        {/* SOUND SETTINGS PANEL */}
        {/* ================================ */}

        {isSoundSettingsOpen && (
          <>
            <button
              type="button"
              aria-label="Close sound settings"
              onClick={() =>
                setIsSoundSettingsOpen(false)
              }
              className="fixed inset-0 z-[59] cursor-default"
            />

            <section
              aria-label="Notification sound settings"
              className="absolute right-0 top-full z-[60] mt-4 w-[min(320px,calc(100vw-32px))] rounded-2xl border border-[#E8DCCE] bg-[#FFFCF8] p-5 text-[#2D1B14] shadow-2xl"
            >
              {/* Settings header */}

              <div className="mb-5 flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C68E58]/15 text-[#6F4E37]">
                  <BellRing size={23} />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-semibold">
                    Notification Sound
                  </h3>

                  <p className="mt-1 text-xs text-[#8B7463]">
                    Repeated Service Bell
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close sound settings"
                  onClick={() =>
                    setIsSoundSettingsOpen(false)
                  }
                  className="rounded-lg bg-[#F5EFE6] p-2 text-[#6F4E37] hover:bg-[#E8DCCE]"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Sound toggle */}

              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F5EFE6] p-3">
                <div className="flex items-center gap-3">
                  {isSoundActive ? (
                    <Volume2
                      size={21}
                      className="text-green-700"
                    />
                  ) : (
                    <VolumeX
                      size={21}
                      className="text-[#8B7463]"
                    />
                  )}

                  <div>
                    <p className="text-sm font-medium">
                      Bell Sound
                    </p>

                    <p
                      className={`mt-1 text-xs ${
                        isSoundActive
                          ? "text-green-700"
                          : "text-[#8B7463]"
                      }`}
                    >
                      {isSoundActive
                        ? "Enabled"
                        : soundEnabled ? "Waiting for browser audio" : "Disabled"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-label="Enable notification sound"
                  aria-checked={soundEnabled}
                  disabled={isUnlocking}
                  onClick={toggleSound}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50 ${
                    isSoundActive
                      ? "bg-green-600"
                      : "bg-[#C8B8AA]"
                  }`}
                >
                  <span
                    className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      isSoundActive
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Browser audio activation */}

              {soundEnabled && !audioReady && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-amber-800">
                    <AlertCircle
                      size={16}
                      className="shrink-0"
                    />

                    Click anywhere on the staff portal to allow
                    your browser to play service
                    bell notifications.
                  </p>
                </div>
              )}

              {/* Reminder interval */}

              <div className="mt-4 flex items-center justify-between border-b border-[#E8DCCE] pb-4">
                <span className="text-xs text-[#6F4E37]">
                  Reminder interval
                </span>

                <span className="rounded-lg bg-[#F5EFE6] px-3 py-1.5 text-xs font-semibold">
                  10 seconds
                </span>
              </div>

              {/* Current ringing status */}

              <div className="mt-4 flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    needsRefresh
                      ? "bg-red-500"
                      : hasPending && isSoundActive
                        ? "animate-pulse bg-amber-500"
                        : "bg-green-500"
                  }`}
                />

                <span className="text-xs text-[#6F4E37]">
                  {needsRefresh
                    ? "Request connection unavailable"
                    : hasPending && isSoundActive
                      ? "Repeated ringing active"
                      : hasPending
                        ? "Pending requests â€” sound off"
                        : "No pending requests"}
                </span>
              </div>

              {/* Sound errors */}

              {soundError && (
                <div
                  role="alert"
                  className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
                >
                  {soundError}
                </div>
              )}

              {/* Test sound button */}

              <button
                type="button"
                disabled={isUnlocking}
                onClick={testSound}
                className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#DCCBBA] bg-white px-4 py-3 text-sm font-semibold text-[#6F4E37] transition hover:bg-[#F5EFE6] disabled:opacity-50"
              >
                {isUnlocking ? (
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />
                ) : (
                  <PlayCircle size={19} />
                )}

                {isUnlocking
                  ? "Activating..."
                  : "Test Sound"}
              </button>

              <p className="mt-4 text-center text-[11px] leading-relaxed text-[#8B7463]">
                The bell repeats every 10 seconds
                until all pending requests are
                accepted or cancelled.
              </p>
            </section>
          </>
        )}
      </div>

      {/* ================================ */}
      {/* SERVICE REQUEST PANEL */}
      {/* ================================ */}

      {isOpen && (
        <ServiceRequestPanel
          {...serviceRequests}
          onClose={closePanel}
        />
      )}
    </>
  );
}

// ==========================================
// STAFF AUTHENTICATION
// ==========================================

export default function ServiceRequestBell() {
  const user = useAuthStore(
    (state) => state.user
  );

  const accessToken = useAuthStore(
    (state) => state.accessToken
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  if (
    !isAuthenticated ||
    !accessToken ||
    !STAFF_ROLES.includes(user?.role)
  ) {
    return null;
  }

  return (
    <ActiveServiceRequestBell
      key={accessToken}
      accessToken={accessToken}
    />
  );
}



