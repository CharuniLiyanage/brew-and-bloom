
import { Link, useNavigate } from "react-router-dom";

import {
  Coffee,
  Clock3,
  MapPin,
  ArrowUpRight,
  Heart,
  LogOut,
} from "lucide-react";

import Logo from "../common/Logo";
import useAuthStore from "../../store/authStore";

const exploreLinks = [
  { name: "Our Menu", path: "/menu" },
  { name: "Craft Your Coffee", path: "/customize" },
  { name: "Reserve a Table", path: "/reservations" },
  { name: "Our Story", path: "/about" },
];

const guestLinks = [
  { name: "Sign In", path: "/login" },
  { name: "Create Account", path: "/register" },
];

const customerLinks = [
  { name: "My Profile", path: "/profile" },
  { name: "My Orders", path: "/orders" },
];

const commonAccountLinks = [
  { name: "Shopping Cart", path: "/cart" },
  { name: "Contact Us", path: "/contact" },
];

const dashboardRoutes = {
  ADMIN: "/admin",
  CASHIER: "/staff/cashier",
  BARISTA: "/staff/barista",
  WAITER: "/staff/waiter",
};

export default function Footer() {
  const navigate = useNavigate();

  /* ========================================
     AUTHENTICATION STATE
  ======================================== */

  const user = useAuthStore((state) => state.user);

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
      user &&
      accessToken &&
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

  /* ========================================
     DYNAMIC ACCOUNT LINKS
  ======================================== */

  const accountLinks = [
    ...(!isLoggedIn ? guestLinks : []),

    ...(isCustomer ? customerLinks : []),

    ...(dashboardPath
      ? [
          {
            name: "My Dashboard",
            path: dashboardPath,
          },
        ]
      : []),

    ...commonAccountLinks,
  ];

  /* ========================================
     LOGOUT
  ======================================== */

  const handleLogout = () => {
    logout();

    navigate("/", { replace: true });
  };

  return (
    <footer className="bg-espresso text-soft-white">

      <div className="section-container py-16 lg:py-20">

        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* ========================================
              BRAND
          ======================================== */}

          <div>
            <Logo light />

            <p className="mt-6 font-heading text-xl italic text-caramel">
              Every sip, a little happiness.
            </p>

            <p className="mt-4 text-sm leading-relaxed text-soft-white/60">
              Handcrafted coffee, delightful flavours,
              and warm moments made just for you.
            </p>

            <div className="mt-6 flex items-center gap-2 text-sm text-caramel">
              <Coffee size={17} />
              Brewed with love.
            </div>
          </div>

          {/* ========================================
              EXPLORE
          ======================================== */}

          <div>
            <h3 className="mb-6 font-heading text-xl font-semibold">
              Explore
            </h3>

            <div className="space-y-4">

              {exploreLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="group flex items-center gap-2 text-sm text-soft-white/65 transition-colors hover:text-caramel"
                >
                  {item.name}

                  <ArrowUpRight
                    size={13}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </Link>
              ))}

            </div>
          </div>

          {/* ========================================
              DYNAMIC ACCOUNT SECTION
          ======================================== */}

          <div>
            <h3 className="mb-6 font-heading text-xl font-semibold">
              Your Account
            </h3>

            <div className="space-y-4">

              {accountLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="block text-sm text-soft-white/65 transition-colors hover:text-caramel"
                >
                  {item.name}
                </Link>
              ))}

              {/* Logout for authenticated users */}

              {isLoggedIn && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm text-soft-white/65 transition-colors hover:text-caramel"
                >
                  <LogOut size={15} />

                  Sign Out
                </button>
              )}

            </div>
          </div>

          {/* ========================================
              VISIT US
          ======================================== */}

          <div>
            <h3 className="mb-6 font-heading text-xl font-semibold">
              Visit Us
            </h3>

            <div className="space-y-5">

              <div className="flex items-start gap-3">
                <MapPin
                  size={19}
                  className="mt-0.5 shrink-0 text-caramel"
                />

                <div className="text-sm leading-relaxed text-soft-white/65">
                  Brew & Bloom Coffee House
                  <br />
                  Ratnapura, Sri Lanka
                  <br />

                  <span className="text-xs">
                    Fictional café concept
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock3
                  size={19}
                  className="mt-0.5 shrink-0 text-caramel"
                />

                <div className="text-sm leading-relaxed text-soft-white/65">
                  Monday – Sunday
                  <br />
                  8:00 AM – 10:00 PM
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* ========================================
            BOTTOM FOOTER
        ======================================== */}

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-center text-xs text-soft-white/50 sm:flex-row">

          <p>
            © {new Date().getFullYear()} Brew & Bloom.
            All rights reserved.
          </p>

          <p className="flex items-center gap-1.5">
            Crafted with

            <Heart
              size={13}
              className="text-caramel"
            />

            and a little coffee.
          </p>

        </div>

      </div>

    </footer>
  );
}
