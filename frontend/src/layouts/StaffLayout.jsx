import {
  Outlet,
  NavLink,
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Coffee,
  ClipboardList,
  ReceiptText,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import useAuthStore from "../store/authStore";

export default function StaffLayout() {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const canViewBills = ["ADMIN", "CASHIER", "BARISTA", "WAITER"].includes(user?.role);

  const navClass = ({ isActive }) =>
    `flex min-h-11 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-[#C68E58] text-[#2D1B14]"
        : "text-white/70 hover:bg-white/10"
    }`;

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-dvh bg-[#F5EFE6] text-[#2D1B14]">
      <header className="bg-[#2D1B14] text-white">
        <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/staff/orders"
              className="flex items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C68E58]/15">
                <Coffee
                  size={27}
                  className="text-[#C68E58]"
                />
              </div>

              <div>
                <h1 className="font-semibold">
                  Brew & Bloom
                </h1>

                <p className="mt-1 text-xs text-[#C68E58]">
                  Staff Portal
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium">
                  {user?.firstName} {user?.lastName}
                </p>

                <p className="text-xs text-[#C68E58]">
                  {user?.role}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                className="rounded-xl bg-white/10 p-3"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>

          <nav className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            <NavLink
              to="/staff/orders"
              className={navClass}
            >
              <ClipboardList size={19} />
              Orders
            </NavLink>

            {canViewBills && (
              <NavLink
                to="/staff/bills"
                className={navClass}
              >
                <ReceiptText size={19} />
                Billing & Payments
              </NavLink>
            )}

            {user?.role === "ADMIN" && (
              <NavLink
                to="/admin"
                className={navClass}
              >
                <LayoutDashboard size={19} />
                Admin Portal
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-[#6F4E37]/10 p-5 text-center text-xs text-[#6F4E37]">
        Brew & Bloom · Staff Operations
      </footer>
    </div>
  );
}