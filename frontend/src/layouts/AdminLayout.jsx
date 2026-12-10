
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-cream">
      {/* Admin sidebar and header */}

      <main>
        <Outlet />
      </main>
    </div>
  );
}
