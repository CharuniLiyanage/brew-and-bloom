
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

import {
  ShieldAlert,
  ArrowLeft,
  Coffee,
  LayoutDashboard,
  LogOut,
} from "lucide-react";

import Logo from "../../components/common/Logo";
import useAuthStore from "../../store/authStore";

const ROLE_ROUTES = {
  CUSTOMER: "/",
  ADMIN: "/admin",
  CASHIER: "/staff/cashier",
  BARISTA: "/staff/barista",
  WAITER: "/staff/waiter",
};

export default function UnauthorizedPage() {
  const reduceMotion = useReducedMotion();

  const user = useAuthStore((state) => state.user);

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const logout = useAuthStore((state) => state.logout);

  const dashboardPath = Object.hasOwn(
    ROLE_ROUTES,
    user?.role
  )
    ? ROLE_ROUTES[user.role]
    : "/";

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-cream">

      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-caramel/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 -z-10 h-96 w-96 rounded-full bg-coffee/10 blur-3xl"
      />

      {/* Brand logo */}

      <header className="px-6 py-8 sm:px-12 lg:px-16">
        <Logo />
      </header>

      {/* Main content */}

      <main className="flex flex-1 items-center justify-center px-6 py-12">

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 25 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
          }}
          className="w-full max-w-xl text-center"
        >

          {/* Error icon */}

          <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-full border border-coffee/15 bg-soft-white shadow-card">

            <ShieldAlert
              size={48}
              strokeWidth={1.5}
              className="text-coffee"
            />

            <div className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-cream bg-espresso">

              <Coffee
                size={17}
                className="text-caramel"
              />

            </div>

          </div>

          {/* Error code */}

          <p className="font-heading text-7xl font-bold leading-none tracking-tighter text-coffee sm:text-9xl">
            403
          </p>

          <div className="my-6 flex items-center justify-center gap-3">

            <span className="h-px w-10 bg-caramel" />

            <span className="text-xs font-medium uppercase tracking-[0.2em] text-coffee">
              Access Denied
            </span>

            <span className="h-px w-10 bg-caramel" />

          </div>

          {/* Error description */}

          <h1 className="font-heading text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
            This area is off-limits.
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-[1.9] text-muted">
            You don't have permission to access this page.
            Let's get you back to a place where you can
            enjoy your Brew & Bloom experience.
          </p>

          {/* Current account */}

          {isAuthenticated && user && (
            <div className="mx-auto mt-7 max-w-sm rounded-2xl border border-border bg-soft-white p-5 shadow-soft">

              <p className="text-xs text-muted">
                Currently signed in as
              </p>

              <p className="mt-2 break-all text-sm font-semibold text-espresso">
                {user.email}
              </p>

              <span className="mt-3 inline-flex rounded-full bg-cream px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-coffee">
                {user.role}
              </span>

            </div>
          )}

          {/* Navigation buttons */}

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">

            <Link
              to="/"
              className="btn-primary w-full sm:w-auto"
            >
              <ArrowLeft size={18} />
              Back to Home
            </Link>

            {isAuthenticated &&
              user &&
              dashboardPath !== "/" && (
                <Link
                  to={dashboardPath}
                  className="btn-secondary w-full sm:w-auto"
                >
                  <LayoutDashboard size={18} />
                  My Dashboard
                </Link>
              )}

            {!isAuthenticated && (
              <Link
                to="/login"
                className="btn-secondary w-full sm:w-auto"
              >
                Sign In
              </Link>
            )}

          </div>

          {/* Switch account */}

          {isAuthenticated && (
            <button
              type="button"
              onClick={logout}
              className="mx-auto mt-7 inline-flex items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-coffee"
            >
              <LogOut size={15} />
              Sign out and use another account
            </button>
          )}

          <p className="mt-10 text-xs italic text-muted">
            Every sip, a little happiness.
          </p>

        </motion.div>

      </main>

      {/* Footer */}

      <footer className="px-6 py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} Brew & Bloom.
        All rights reserved.
      </footer>

    </section>
  );
}
