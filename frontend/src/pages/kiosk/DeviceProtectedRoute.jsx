import { Navigate, Outlet } from "react-router-dom";

import {
  WifiOff,
  RefreshCw,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";
import CoffeeLoader from "../../components/common/CoffeeLoader";

export default function DeviceProtectedRoute() {
  const {
    credential,
    device,
    initialized,
    isLoading,
    connectionError,
    initialize,
  } = useDeviceStore();

  if (!initialized || isLoading) {
    return (
      <CoffeeLoader
        fullScreen
        message="Connecting to your table..."
      />
    );
  }

  if (!credential) {
    return (
      <Navigate
        to="/kiosk/pair"
        replace
      />
    );
  }

  if (!device || connectionError) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-cream p-6">
        <div className="w-full max-w-md rounded-[2rem] border border-border bg-soft-white p-8 text-center shadow-premium">

          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-cream">
            <WifiOff
              size={40}
              strokeWidth={1.5}
              className="text-coffee"
            />
          </div>

          <p className="section-eyebrow">
            Brew &amp; Bloom
          </p>

          <h2 className="mt-3 text-2xl font-semibold text-espresso">
            Connection Interrupted
          </h2>

          <p
            role="alert"
            className="mt-4 break-words text-sm leading-relaxed text-muted"
          >
            {connectionError ||
              "Unable to verify your table device."}
          </p>

          <button
            type="button"
            onClick={() => initialize()}
            disabled={isLoading}
            className="btn-primary mt-7 min-h-12 w-full"
          >
            <RefreshCw size={19} />

            Reconnect Device
          </button>

          <p className="mt-5 text-xs leading-relaxed text-muted">
            Please contact a member of staff if the
            connection problem continues.
          </p>

        </div>
      </main>
    );
  }

  return <Outlet />;
}