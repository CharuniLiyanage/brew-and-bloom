
import { Outlet } from "react-router-dom";

export default function StaffLayout() {
  return (
    <div className="min-h-screen bg-soft-white">
      {/* Staff navigation and header */}

      <main>
        <Outlet />
      </main>
    </div>
  );
}
