import { Outlet } from "react-router-dom";

import DeviceInitializer from "../pages/kiosk/DeviceInitializer";
import SessionInitializer from "../components/kiosk/SessionInitializer";

export default function KioskLayout() {
  return (
    <div className="min-h-screen bg-cream">
      <DeviceInitializer />

      <SessionInitializer />

      <Outlet />
    </div>
  );
}