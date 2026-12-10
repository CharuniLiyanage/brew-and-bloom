
import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";

import {
  ShoppingBag,
  UserRound,
  Menu,
  X,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import Logo from "../common/Logo";

const navigationLinks = [
  { name: "Home", path: "/" },
  { name: "Menu", path: "/menu" },
  { name: "Craft Coffee", path: "/customize" },
  { name: "Our Story", path: "/about" },
  { name: "Contact", path: "/contact" },
];

export default function Navbar() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const [scrolled, setScrolled] = useState(
    () => window.scrollY > 40
  );

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const isHomePage = location.pathname === "/";

  const transparent =
    isHomePage && !scrolled && !mobileMenuOpen;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () =>
      window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const iconClass = `flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300 ${
    transparent
      ? "text-soft-white hover:bg-white/10"
      : "text-espresso hover:bg-cream"
  }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        transparent
          ? "border-b border-white/10 bg-espresso/70 py-5"
          : "border-b border-border/70 bg-soft-white/95 py-3 shadow-soft backdrop-blur-xl"
      }`}
    >
      <div className="section-container flex items-center justify-between gap-4">

        {/* Brand logo */}

        <div onClick={() => setMobileMenuOpen(false)}>
          <Logo light={transparent} />
        </div>

        {/* Desktop navigation */}

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 xl:flex"
        >
          {navigationLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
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

        {/* Navigation actions */}

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className={iconClass}
            onClick={() => setMobileMenuOpen(false)}
          >
            <ShoppingBag size={21} strokeWidth={1.7} />
          </Link>

          <Link
            to="/login"
            aria-label="My account"
            className={`${iconClass} hidden sm:flex`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <UserRound size={22} strokeWidth={1.7} />
          </Link>

          <Link
            to="/reservations"
            className={`ml-2 hidden items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold transition-all duration-300 lg:inline-flex ${
              transparent
                ? "bg-caramel text-espresso hover:bg-[#d7a574]"
                : "bg-espresso text-soft-white hover:bg-coffee"
            }`}
            onClick={() => setMobileMenuOpen(false)}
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
            onClick={() =>
              setMobileMenuOpen((previous) => !previous)
            }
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

      {/* Mobile navigation */}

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
            animate={{ opacity: 1, height: "auto" }}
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

              <div className="space-y-1">

                {navigationLinks.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={() => setMobileMenuOpen(false)}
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

              <div className="mt-5 space-y-3 border-t border-border pt-5">

                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary w-full"
                >
                  <UserRound size={18} />
                  My Account
                </Link>

                <Link
                  to="/reservations"
                  onClick={() => setMobileMenuOpen(false)}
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
