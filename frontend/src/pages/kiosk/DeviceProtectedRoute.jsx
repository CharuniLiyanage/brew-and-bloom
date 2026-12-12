import { Navigate, Outlet } from "react-router-dom";

import {
  Coffee,
  Loader2,
  WifiOff,
  RefreshCw,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";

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
      <div className="flex min-h-screen flex-col
                      items-center justify-center
                      bg-cream text-coffee">

        <Coffee size={48} strokeWidth={1.4} />

        <Loader2
          size={24}
          className="mt-6 animate-spin"
        />

        <p className="mt-4 text-sm">
          Connecting your table...
        </p>
      </div>
    );
  }

  if (!credential) {
    return <Navigate to="/kiosk/pair" replace />;
  }

  if (!device || connectionError) {
    return (
      <div className="flex min-h-screen items-center
                      justify-center bg-cream p-6">

        <div className="w-full max-w-md rounded-3xl
                        bg-soft-white p-10 text-center
                        shadow-card">

          <WifiOff
            size={45}
            className="mx-auto text-coffee"
          />

          <h2 className="mt-5 text-xl font-semibold">
            Connection Interrupted
          </h2>

          <p className="mt-3 text-sm text-muted">
            {connectionError ||
              "Unable to verify this table screen."}
          </p>

          <button
            type="button"
            onClick={initialize}
            className="btn-primary mt-6"
          >
            <RefreshCw size={17} />
            Reconnect
          </button>
        </div>
      </div>
    );
  }

  return <Outlet />;
}