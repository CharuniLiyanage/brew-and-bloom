import { Navigate, Outlet } from "react-router-dom";

import {
  Coffee,
  Loader2,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";
import useTableSessionStore from "../../store/tableSessionStore";

export default function KioskSessionProtectedRoute() {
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
  } = useTableSessionStore();

  if (
    !initialized ||
    isLoading ||
    isStarting ||
    isCancelling
  ) {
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

        <h2 className="text-lg font-semibold text-[#2D1B14]">
          Preparing your table experience
        </h2>

        <p className="text-sm text-[#6F4E37]">
          Please wait while we verify your session.
        </p>

      </div>
    );
  }

  const validDevice = Boolean(
    device?.id &&
    device.tableActive &&
    device.operationalStatus === "OPERATIONAL"
  );

  const validSession = Boolean(
    session?.id &&
    session.open &&
    ["ACTIVE", "BILL_REQUESTED"].includes(session.status) &&
    session.deviceId === device?.id &&
    session.tableId === device?.tableId
  );

  if (
    !validDevice ||
    !validSession ||
    needsRefresh
  ) {
    return <Navigate to="/kiosk" replace />;
  }

  return <Outlet key={session.id} />;
}