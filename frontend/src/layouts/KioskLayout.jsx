import { Outlet } from "react-router-dom";

import DeviceInitializer from "../pages/kiosk/DeviceInitializer";

export default function KioskLayout() {
  return (
    <main className="min-h-screen bg-cream">

      <DeviceInitializer />

      <Outlet />

    </main>
  );
}