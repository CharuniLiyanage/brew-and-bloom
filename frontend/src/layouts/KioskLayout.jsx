
import { Outlet } from "react-router-dom";

export default function KioskLayout() {
  return (
    <main className="min-h-screen bg-cream">
      <Outlet />
    </main>
  );
}
