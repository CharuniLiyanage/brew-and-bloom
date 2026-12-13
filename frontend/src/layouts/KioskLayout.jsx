import { Outlet } from "react-router-dom";

import DeviceInitializer from "../pages/kiosk/DeviceInitializer";
import SessionInitializer from "../components/kiosk/SessionInitializer";
import KioskScrollToTop from "../components/kiosk/KioskScrollToTop";

import "../components/kiosk/kioskUX.css";

export default function KioskLayout() {
  return (
    <div className="kiosk-ux w-full min-w-0 max-w-full min-h-screen bg-[#F5EFE6] text-[#2D1B14]">

      <DeviceInitializer />

      <SessionInitializer />

      <KioskScrollToTop />

      <Outlet />

    </div>
  );
}