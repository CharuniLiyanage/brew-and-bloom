import { useCallback, useState } from "react";

import {
  BellRing,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";
import useTableSessionStore from "../../store/tableSessionStore";

import useKioskServiceRequests from "../../hooks/useKioskServiceRequests";

import ServiceRequestModal from "./ServiceRequestModal";

// ==========================================
// ACTIVE SERVICE BELL
// ==========================================

function ActiveServiceBell({
  credential,
  sessionId,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const serviceRequest = useKioskServiceRequests(
    credential,
    sessionId
  );

  const {
    request,
    hasActiveRequest,
    dismissTerminalRequest,
  } = serviceRequest;

  const isPending =
    request?.status === "PENDING";

  const isAccepted =
    request?.status === "ACCEPTED";

  // ==========================================
  // CLOSE ASSISTANCE MODAL
  // ==========================================

  const closeModal = useCallback(() => {
    // Dismiss completed or cancelled requests.
    // Pending and accepted requests remain active.

    dismissTerminalRequest();

    setIsOpen(false);
  }, [dismissTerminalRequest]);

  return (
    <>
      {/* Floating assistance button */}

      <button
        type="button"
        aria-label={
          hasActiveRequest
            ? "View your service request"
            : "Request assistance"
        }
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-[calc(120px+env(safe-area-inset-bottom))] right-4 z-[45] flex min-h-14 items-center gap-2 rounded-full border border-[#C68E58]/40 bg-[#6F4E37] px-4 py-3 text-white shadow-xl transition hover:-translate-y-1 hover:bg-[#4B3023] active:scale-95 sm:right-6 sm:px-5"
      >
        <div className="relative">
          {isPending ? (
            <Clock3 size={23} />
          ) : isAccepted ? (
            <CheckCircle2 size={23} />
          ) : (
            <BellRing size={23} />
          )}

          {hasActiveRequest && (
            <span
              className={`absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#6F4E37] ${
                isAccepted
                  ? "bg-green-400"
                  : "animate-pulse bg-amber-400"
              }`}
            />
          )}
        </div>

        <span className="text-sm font-semibold">
          {isPending
            ? "Request Sent"
            : isAccepted
              ? "On Our Way"
              : "Need Help?"}
        </span>
      </button>

      {/* Assistance modal */}

      {isOpen && (
        <ServiceRequestModal
          {...serviceRequest}
          onClose={closeModal}
        />
      )}
    </>
  );
}

// ==========================================
// SERVICE BELL AVAILABILITY
// ==========================================

export default function ServiceBell() {
  const credential = useDeviceStore(
    (state) => state.credential
  );

  const device = useDeviceStore(
    (state) => state.device
  );

  const connectionError = useDeviceStore(
    (state) => state.connectionError
  );

  const session = useTableSessionStore(
    (state) => state.session
  );

  const initialized = useTableSessionStore(
    (state) => state.initialized
  );

  const needsRefresh = useTableSessionStore(
    (state) => state.needsRefresh
  );

  // Service bell is available only for
  // a valid and active table session.

  const isAvailable =
    credential &&
    device &&
    !connectionError &&
    initialized &&
    !needsRefresh &&
    session?.id &&
    session.open &&
    session.status === "ACTIVE" &&
    device.tableActive &&
    device.operationalStatus === "OPERATIONAL" &&
    session.deviceId === device.id &&
    session.tableId === device.tableId;

  if (!isAvailable) {
    return null;
  }

  return (
    <ActiveServiceBell
      key={`${credential}:${session.id}`}
      credential={credential}
      sessionId={session.id}
    />
  );
}