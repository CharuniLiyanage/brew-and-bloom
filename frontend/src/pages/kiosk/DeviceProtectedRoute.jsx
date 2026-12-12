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

  // Wait until device verification is complete.

  if (!initialized || isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#F5EFE6] p-6 text-center">

        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#E7D8C8]">

          <Coffee
            size={45}
            className="text-[#6F4E37]"
          />

        </div>

        <Loader2
          size={28}
          className="animate-spin text-[#C68E58]"
        />

        <h2 className="text-xl font-semibold text-[#2D1B14]">
          Connecting to Brew & Bloom
        </h2>

        <p className="text-sm text-[#6F4E37]">
          Verifying your table device...
        </p>

      </div>
    );
  }

  // Unregistered devices must complete pairing.

  if (!credential) {
    return (
      <Navigate
        to="/kiosk/pair"
        replace
      />
    );
  }

  // Handle device connection failures.

  if (!device || connectionError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] p-6">

        <div className="w-full max-w-md rounded-3xl bg-[#FFFCF8] p-8 text-center shadow-xl">

          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#E7D8C8]">

            <WifiOff
              size={36}
              className="text-[#6F4E37]"
            />

          </div>

          <h2 className="text-xl font-semibold text-[#2D1B14]">
            Connection Interrupted
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#6F4E37]">
            {connectionError ||
              "Unable to verify your table device."}
          </p>

          <button
            type="button"
            onClick={() => initialize()}
            disabled={isLoading}
            className="mt-7 flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#6F4E37] px-5 py-3 font-medium text-white transition hover:bg-[#4B3023] disabled:opacity-50"
          >

            <RefreshCw size={19} />

            Reconnect Device

          </button>

          <p className="mt-5 text-xs text-[#A67B5B]">
            Please contact a member of staff if the
            connection problem continues.
          </p>

        </div>

      </div>
    );
  }

  // Registered devices can access the welcome page.

  return <Outlet />;
}