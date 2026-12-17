import {
  ArrowLeft,
  Coffee,
  Utensils,
  LayoutDashboard,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import Logo from "../../components/common/Logo";
import useAuthStore from "../../store/authStore";

const STAFF_ROLES = [
  "CASHIER",
  "BARISTA",
  "WAITER",
];

export default function NotFoundPage() {
  const location = useLocation();

  const user = useAuthStore(
    (state) => state.user
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const isKiosk =
    location.pathname === "/kiosk" ||
    location.pathname.startsWith("/kiosk/");

  const role = isAuthenticated
    ? user?.role
    : null;

  const dashboardPath =
    role === "ADMIN"
      ? "/admin"
      : STAFF_ROLES.includes(role)
        ? "/staff"
        : null;

  return (
    <section className="relative isolate flex min-h-[100dvh] flex-col overflow-hidden bg-cream">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-caramel/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 -z-10 h-96 w-96 rounded-full bg-coffee/10 blur-3xl"
      />

      <header className="px-6 py-8 sm:px-12 lg:px-16">
        {isKiosk ? (
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-espresso text-caramel">
              <Coffee size={25} />
            </div>

            <div>
              <p className="font-bold text-espresso">
                Brew &amp; Bloom
              </p>

              <p className="text-[10px] uppercase tracking-widest text-coffee">
                Coffee &amp; Moments
              </p>
            </div>
          </div>
        ) : (
          <Logo />
        )}
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-10">

        <div className="w-full max-w-xl animate-fade-up text-center">

          <div
            aria-hidden="true"
            className="relative mx-auto flex h-48 max-w-sm items-center justify-center sm:h-56"
          >
            <span className="select-none text-[120px] font-bold leading-none tracking-tighter text-[#E5D7C8] sm:text-[170px]">
              404
            </span>

            <div className="absolute flex h-24 w-24 items-center justify-center rounded-full border border-caramel/30 bg-soft-white shadow-card sm:h-28 sm:w-28">

              <Coffee
                size={52}
                strokeWidth={1.4}
                className="text-coffee"
              />

            </div>
          </div>

          <div className="mb-6 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-caramel" />

            <span className="section-eyebrow">
              Page Not Found
            </span>

            <span className="h-px w-8 bg-caramel" />
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-espresso sm:text-5xl">
            Lost your brew?
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted sm:text-base">
            This page seems to have wandered off.
            Let's get you back to something freshly
            brewed.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">

            <Link
              to={isKiosk ? "/kiosk" : "/"}
              replace
              className="btn-primary min-h-12"
            >
              <ArrowLeft size={18} />

              {isKiosk
                ? "Back to Table"
                : "Back to Home"}
            </Link>

            {!isKiosk && (
              <Link
                to={dashboardPath || "/menu"}
                className="btn-secondary min-h-12"
              >
                {dashboardPath ? (
                  <>
                    <LayoutDashboard size={18} />
                    My Dashboard
                  </>
                ) : (
                  <>
                    <Utensils size={18} />
                    Explore Menu
                  </>
                )}
              </Link>
            )}

          </div>

          <p className="mt-10 text-xs italic text-muted">
            Every sip, a little happiness.
          </p>

        </div>

      </main>

      <footer className="px-6 py-6 text-center text-xs text-muted">
        &copy; {new Date().getFullYear()} Brew &amp; Bloom.
        All rights reserved.
      </footer>

    </section>
  );
}