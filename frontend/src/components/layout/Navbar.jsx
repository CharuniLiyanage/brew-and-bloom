import { useEffect, useRef, useState } from "react";

import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  UserRound,
  Menu,
  X,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ReceiptText,
  LogOut,
  LayoutDashboard,
  LogIn,
  UserPlus,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import Logo from "../common/Logo";
import CartButton from "./CartButton";

import useAuthStore from "../../store/authStore";

const navigationLinks = [
  { name: "Home", path: "/" },
  { name: "Menu", path: "/menu" },
  { name: "Craft Coffee", path: "/customize" },
  { name: "Our Story", path: "/about" },
  { name: "Contact", path: "/contact" },
];

const dashboardRoutes = {
  ADMIN: "/admin",
  CASHIER: "/staff/cashier",
  BARISTA: "/staff/barista",
  WAITER: "/staff/waiter",
};

const roleLabels = {
  CUSTOMER: "Customer",
  ADMIN: "Administrator",
  CASHIER: "Cashier",
  BARISTA: "Barista",
  WAITER: "Waiter",
};

/* ========================================
   USER AVATAR
======================================== */

function UserAvatar({ user, size = "default" }) {
  const [imageFailed, setImageFailed] = useState(false);

  const initials =
    `${user?.firstName?.charAt(0) || ""}${
      user?.lastName?.charAt(0) || ""
    }`.toUpperCase() || "U";

  const sizeClass =
    size === "large"
      ? "h-12 w-12 text-base"
      : "h-8 w-8 text-xs";

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream font-semibold text-coffee ${sizeClass}`}
    >
      {user?.profileImageUrl && !imageFailed ? (
        <img
          src={user.profileImageUrl}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}

/* ========================================
   NAVBAR
======================================== */

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const accountRef = useRef(null);
  const accountButtonRef = useRef(null);

  /* Authentication state */

  const user = useAuthStore(
    (state) => state.user
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const accessToken = useAuthStore(
    (state) => state.accessToken
  );

  const expiresAt = useAuthStore(
    (state) => state.expiresAt
  );

  const logout = useAuthStore(
    (state) => state.logout
  );

  const isLoggedIn = Boolean(
    isAuthenticated &&
    accessToken &&
    user &&
    expiresAt &&
    Date.now() < expiresAt
  );

  const isCustomer =
    isLoggedIn && user.role === "CUSTOMER";

  const dashboardPath =
    isLoggedIn &&
    Object.hasOwn(dashboardRoutes, user.role)
      ? dashboardRoutes[user.role]
      : null;

  /* Navigation state */

  const [scrolled, setScrolled] = useState(
    () => window.scrollY > 40
  );

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [accountMenuOpen, setAccountMenuOpen] =
    useState(false);

  const isHomePage = location.pathname === "/";

  const transparent =
    isHomePage && !scrolled && !mobileMenuOpen;

  /* Scroll effect */

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener(
        "scroll",
        handleScroll
      );
  }, []);

  /* Close menus when clicking outside */

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handleOutsideClick = (event) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () =>
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
  }, [accountMenuOpen]);

  /* Escape key support */

  useEffect(() => {
    if (!mobileMenuOpen && !accountMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (accountMenuOpen) {
          accountButtonRef.current?.focus();
        }

        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
  }, [mobileMenuOpen, accountMenuOpen]);

  /* Close menus */

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  };

  /* Logout */

  const handleLogout = () => {
    closeMenus();

    logout();

    navigate("/", { replace: true });
  };

  /* Dynamic styles */

  const iconClass = `flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 ${
    transparent
      ? "text-soft-white hover:bg-white/10"
      : "text-espresso hover:bg-cream"
  }`;

  const dropdownLinkClass =
    "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-espresso transition-colors hover:bg-cream hover:text-coffee";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        transparent
          ? "border-b border-white/10 bg-espresso/70 py-5"
          : "border-b border-border/70 bg-soft-white/95 py-3 shadow-soft backdrop-blur-xl"
      }`}
    >
      <div className="section-container flex items-center justify-between gap-4">

        {/* ========================================
            BRAND LOGO
        ======================================== */}

        <div onClick={closeMenus}>
          <Logo light={transparent} />
        </div>

        {/* ========================================
            DESKTOP NAVIGATION
        ======================================== */}

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 xl:flex"
        >
          {navigationLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={closeMenus}
              className={({ isActive }) =>
                `relative py-2 text-sm font-medium transition-colors duration-300 ${
                  isActive
                    ? transparent
                      ? "text-caramel"
                      : "text-coffee"
                    : transparent
                      ? "text-soft-white/90 hover:text-caramel"
                      : "text-espresso/80 hover:text-coffee"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.name}

                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={{
                        duration: reduceMotion ? 0 : 0.3,
                      }}
                      className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-caramel"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* ========================================
            NAVIGATION ACTIONS
        ======================================== */}

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">

          {/* Shopping Cart with Dynamic Counter */}

          <CartButton
            isLoggedIn={isLoggedIn}
            isCustomer={isCustomer}
            className={iconClass}
            onClick={closeMenus}
          />

          {/* ========================================
              DESKTOP ACCOUNT
          ======================================== */}

          <div
            ref={accountRef}
            className="relative hidden sm:block"
          >
            {!isLoggedIn ? (
              <Link
                to="/login"
                aria-label="Sign in"
                className={iconClass}
                onClick={closeMenus}
              >
                <UserRound
                  size={22}
                  strokeWidth={1.7}
                />
              </Link>
            ) : (
              <>
                {/* Account dropdown toggle */}

                <button
                  ref={accountButtonRef}
                  type="button"
                  aria-label="My account"
                  aria-expanded={accountMenuOpen}
                  aria-controls="account-dropdown"
                  onClick={() => {
                    setMobileMenuOpen(false);

                    setAccountMenuOpen(
                      (previous) => !previous
                    );
                  }}
                  className={`flex items-center gap-1.5 rounded-full p-1.5 pr-2.5 transition-colors duration-300 ${
                    transparent
                      ? "text-soft-white hover:bg-white/10"
                      : "text-espresso hover:bg-cream"
                  }`}
                >
                  <UserAvatar
                    key={user.profileImageUrl || user.id}
                    user={user}
                  />

                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-300 ${
                      accountMenuOpen
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {/* Account dropdown */}

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      id="account-dropdown"
                      aria-label="Account navigation"
                      initial={
                        reduceMotion
                          ? false
                          : {
                              opacity: 0,
                              y: -8,
                              scale: 0.97,
                            }
                      }
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        y: reduceMotion ? 0 : -8,
                      }}
                      transition={{
                        duration: reduceMotion
                          ? 0
                          : 0.2,
                      }}
                      className="absolute right-0 top-[calc(100%+16px)] w-72 overflow-hidden rounded-2xl border border-border bg-soft-white shadow-premium"
                    >

                      {/* User information */}

                      <div className="border-b border-border bg-cream/60 p-4">

                        <div className="flex items-center gap-3">

                          <UserAvatar
                            key={user.profileImageUrl || user.id}
                            user={user}
                            size="large"
                          />

                          <div className="min-w-0 flex-1">

                            <p className="truncate text-sm font-semibold text-espresso">
                              {user.firstName}{" "}
                              {user.lastName}
                            </p>

                            <p className="mt-1 truncate text-xs text-muted">
                              {user.email}
                            </p>

                          </div>

                        </div>

                        <span className="mt-3 inline-flex rounded-full bg-sage/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-success">
                          {roleLabels[user.role] ||
                            user.role}
                        </span>

                      </div>

                      {/* Account links */}

                      <div className="space-y-1 p-2">

                        {isCustomer && (
                          <>
                            <Link
                              to="/profile"
                              onClick={closeMenus}
                              className={dropdownLinkClass}
                            >
                              <UserRound
                                size={18}
                                className="text-coffee"
                              />

                              My Profile
                            </Link>

                            <Link
                              to="/orders"
                              onClick={closeMenus}
                              className={dropdownLinkClass}
                            >
                              <ReceiptText
                                size={18}
                                className="text-coffee"
                              />

                              My Orders
                            </Link>
                          </>
                        )}

                        {dashboardPath && (
                          <Link
                            to={dashboardPath}
                            onClick={closeMenus}
                            className={dropdownLinkClass}
                          >
                            <LayoutDashboard
                              size={18}
                              className="text-coffee"
                            />

                            My Dashboard
                          </Link>
                        )}

                      </div>

                      {/* Sign out */}

                      <div className="border-t border-border p-2">

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-danger transition-colors hover:bg-danger/10"
                        >
                          <LogOut size={18} />

                          Sign Out
                        </button>

                      </div>

                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>

          {/* Reservation button */}

          <Link
            to="/reservations"
            className={`ml-2 hidden items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold transition-all duration-300 lg:inline-flex ${
              transparent
                ? "bg-caramel text-espresso hover:bg-[#d7a574]"
                : "bg-espresso text-soft-white hover:bg-coffee"
            }`}
            onClick={closeMenus}
          >
            Reserve a Table

            <ArrowUpRight size={15} />
          </Link>

          {/* Mobile menu toggle */}

          <button
            type="button"
            aria-label={
              mobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => {
              setAccountMenuOpen(false);

              setMobileMenuOpen(
                (previous) => !previous
              );
            }}
            className={`${iconClass} xl:hidden`}
          >
            {mobileMenuOpen ? (
              <X size={25} />
            ) : (
              <Menu size={25} />
            )}
          </button>

        </div>
      </div>

      {/* ========================================
          MOBILE NAVIGATION
      ======================================== */}

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, height: 0 }
            }
            animate={{
              opacity: 1,
              height: "auto",
            }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0 }
            }
            transition={{
              duration: reduceMotion ? 0 : 0.3,
            }}
            className="overflow-hidden xl:hidden"
          >
            <div className="section-container max-h-[75dvh] overflow-y-auto pb-5 pt-6">

              {/* Mobile navigation links */}

              <div className="space-y-1">

                {navigationLinks.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-cream text-coffee"
                          : "text-espresso hover:bg-cream"
                      }`
                    }
                  >
                    {item.name}

                    <ArrowUpRight size={16} />
                  </NavLink>
                ))}

              </div>

              {/* Mobile account section */}

              <div className="mt-5 space-y-3 border-t border-border pt-5">

                {isLoggedIn ? (
                  <>
                    {/* User information */}

                    <div className="flex items-center gap-3 rounded-2xl border border-border bg-cream/60 p-4">

                      <UserAvatar
                        key={user.profileImageUrl || user.id}
                        user={user}
                        size="large"
                      />

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-semibold text-espresso">
                          {user.firstName}{" "}
                          {user.lastName}
                        </p>

                        <p className="mt-1 truncate text-xs text-muted">
                          {user.email}
                        </p>

                        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-success">
                          {roleLabels[user.role] ||
                            user.role}
                        </p>

                      </div>

                    </div>

                    {/* Customer navigation */}

                    {isCustomer && (
                      <>
                        <Link
                          to="/profile"
                          onClick={closeMenus}
                          className="btn-secondary w-full"
                        >
                          <UserRound size={18} />

                          My Profile
                        </Link>

                        <Link
                          to="/orders"
                          onClick={closeMenus}
                          className="btn-secondary w-full"
                        >
                          <ReceiptText size={18} />

                          My Orders
                        </Link>
                      </>
                    )}

                    {/* Staff and admin navigation */}

                    {dashboardPath && (
                      <Link
                        to={dashboardPath}
                        onClick={closeMenus}
                        className="btn-secondary w-full"
                      >
                        <LayoutDashboard size={18} />

                        My Dashboard
                      </Link>
                    )}

                    {/* Mobile logout */}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-danger/30 px-7 py-3.5 text-sm font-semibold text-danger transition-colors hover:bg-danger/10"
                    >
                      <LogOut size={18} />

                      Sign Out
                    </button>

                  </>
                ) : (
                  <>
                    {/* Guest navigation */}

                    <Link
                      to="/login"
                      onClick={closeMenus}
                      className="btn-secondary w-full"
                    >
                      <LogIn size={18} />

                      Sign In
                    </Link>

                    <Link
                      to="/register"
                      onClick={closeMenus}
                      className="btn-secondary w-full"
                    >
                      <UserPlus size={18} />

                      Create Account
                    </Link>
                  </>
                )}

                {/* Mobile reservation button */}

                <Link
                  to="/reservations"
                  onClick={closeMenus}
                  className="btn-primary w-full"
                >
                  <CalendarDays size={18} />

                  Reserve a Table
                </Link>

              </div>

            </div>
          </motion.nav>
        )}
      </AnimatePresence>

    </header>
  );
}