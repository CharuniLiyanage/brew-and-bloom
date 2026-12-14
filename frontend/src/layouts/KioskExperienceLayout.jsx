import ServiceBell from "../components/kiosk/ServiceBell";
import useKioskPaymentCompletion from "../hooks/useKioskPaymentCompletion";
import useKioskOrderSession from "../hooks/useKioskOrderSession";
import useKioskOrderStore from "../store/kioskOrderStore";
import OrderSuccessModal from "../components/kiosk/OrderSuccessModal";

import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  Loader2,
  Coffee,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import KioskHeader from "../components/kiosk/KioskHeader";
import KioskNavigation from "../components/kiosk/KioskNavigation";

import useKioskCartSession from "../hooks/useKioskCartSession";
import useTableSessionStore from "../store/tableSessionStore";
import useKioskCartStore from "../store/kioskCartStore";

import { Link } from "react-router-dom";

export default function KioskExperienceLayout() {
  useKioskOrderSession();
  useKioskPaymentCompletion();

  const lastOrder = useKioskOrderStore(
    (state) => state.lastOrder
  );

  const dismissSuccess = useKioskOrderStore(
    (state) => state.dismissSuccess
  );

  const location = useLocation();

  const {
    device,
    session,
    isConnected,
    isSessionReady,
    isActiveSession,
  } = useKioskCartSession();

  const isLoading = useTableSessionStore(
    (state) => state.isLoading
  );

  const isStarting = useTableSessionStore(
    (state) => state.isStarting
  );

  const isCancelling = useTableSessionStore(
    (state) => state.isCancelling
  );

  const needsRefresh = useTableSessionStore(
    (state) => state.needsRefresh
  );

  const sessionError = useTableSessionStore(
    (state) => state.error
  );

  const initialize = useTableSessionStore(
    (state) => state.initialize
  );

  const cartNeedsRefresh = useKioskCartStore(
    (state) => state.needsRefresh
  );

  const cartLoading = useKioskCartStore(
    (state) => state.isLoading
  );

  const cartMutating = useKioskCartStore(
    (state) => state.isMutating
  );

  const refreshCart = useKioskCartStore(
    (state) => state.refreshCart
  );

  const isBusy =
    isLoading ||
    isStarting ||
    isCancelling;

  // Wait for session operations to complete.

  if (isBusy) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#F5EFE6] px-6 text-center">

        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#6F4E37]/10">
          <Coffee
            size={36}
            className="text-[#6F4E37]"
          />
        </div>

        <Loader2
          size={28}
          className="animate-spin text-[#C68E58]"
        />

        <h2 className="text-xl font-semibold text-[#2D1B14]">
          Preparing your experience
        </h2>

        <p className="text-sm text-[#6F4E37]">
          Please wait a moment.
        </p>

      </div>
    );
  }

  // Session could not be verified.

  if (needsRefresh) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] p-6">

        <div className="w-full max-w-md rounded-3xl bg-[#FFFCF8] p-8 text-center shadow-xl">

          <AlertCircle
            size={45}
            className="mx-auto mb-5 text-[#C68E58]"
          />

          <h2 className="text-xl font-semibold text-[#2D1B14]">
            Session verification required
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#6F4E37]">
            {sessionError ||
              "We need to reconnect to your table session before you can continue."}
          </p>

          <button
            type="button"
            onClick={() => initialize()}
            className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6F4E37] px-5 py-3 font-medium text-white hover:bg-[#4B3023]"
          >
            <RefreshCw size={18} />
            Refresh Session
          </button>

          <Link
            to="/kiosk"
            className="mt-4 flex min-h-12 items-center justify-center gap-2 text-sm font-medium text-[#6F4E37]"
          >
            <ArrowLeft size={17} />
            Back to Welcome
          </Link>

        </div>
      </div>
    );
  }

  // Wait for initial session verification.

  if (!isSessionReady && isConnected) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6]">

        <div
          role="status"
          className="flex flex-col items-center gap-4 text-[#6F4E37]"
        >
          <Loader2
            size={35}
            className="animate-spin"
          />

          <p>Connecting to your table...</p>
        </div>

      </div>
    );
  }

  // Prevent access without a valid device and session.

  if (
    !isConnected ||
    !device ||
    !session ||
    (!isActiveSession && !(session.status === "BILL_REQUESTED" && session.open && device.tableActive && device.operationalStatus === "OPERATIONAL" && session.deviceId === device.id && session.tableId === device.tableId))
  ) {
    return (
      <Navigate
        to="/kiosk"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (
    session.status === "BILL_REQUESTED" &&
    !["/kiosk/orders", "/kiosk/bill"].includes(location.pathname)
  ) {
    return <Navigate to="/kiosk/bill" replace />;
  }

return (
    <div className="w-full min-w-0 max-w-full min-h-screen bg-[#F5EFE6] text-[#2D1B14]">

      <KioskHeader />

      {/* Cart synchronization warning */}

      {session.status === "ACTIVE" && cartNeedsRefresh && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3">

          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">

            <div className="flex items-center gap-2 text-sm text-amber-900">
              <AlertCircle
                size={20}
                className="shrink-0"
              />

              <span>
                Refresh your cart before making further changes.
              </span>
            </div>

            <button
              type="button"
              disabled={cartLoading || cartMutating}
              onClick={() => refreshCart()}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-amber-100 px-4 py-2 text-sm font-medium text-amber-900 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={
                  cartLoading
                    ? "animate-spin"
                    : ""
                }
              />

              {cartLoading
                ? "Refreshing..."
                : "Refresh Cart"}
            </button>

          </div>
        </div>
      )}

      {/* Active kiosk page */}

      <main className="mx-auto w-full min-w-0 min-h-[70vh] max-w-[1600px] px-3 sm:px-5 pb-[calc(112px+env(safe-area-inset-bottom))] pt-4 lg:px-8 lg:pt-8">

        <Outlet key={session.id} />

      </main>

      <KioskNavigation />

      <ServiceBell />

      <OrderSuccessModal
        order={lastOrder}
        onClose={dismissSuccess}
      />

    </div>
  );
}