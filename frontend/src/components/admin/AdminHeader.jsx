
import { useEffect, useRef, useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  ChevronDown,
  ChevronRight,
  CalendarDays,
  ShieldCheck,
  LayoutDashboard,
  ExternalLink,
  LogOut,
} from "lucide-react";

import useAuthStore from "../../store/authStore";
import { getAdminPageTitle } from "../../constants/adminNavigation";

const AdminHeader = ({ onOpenMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const dropdownRef = useRef(null);
  const dropdownButtonRef = useRef(null);

  const pageTitle = getAdminPageTitle(location.pathname);

  const fullName =
    [user?.firstName, user?.lastName]
      .filter(Boolean)
      .join(" ") || "Administrator";

  const initials =
    `${user?.firstName?.charAt(0) || ""}${
      user?.lastName?.charAt(0) || ""
    }`.toUpperCase() || "A";

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(new Date());

  // Reset image fallback when the profile image changes.
  useEffect(() => {
    setImageFailed(false);
  }, [user?.profileImageUrl]);

  // Close dropdown when navigating.
  useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname]);

  // Close dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!dropdownOpen) return;

    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        dropdownButtonRef.current?.focus();
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [dropdownOpen]);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header
      className="sticky top-0 z-30 border-b border-border/70
        bg-soft-white/95 backdrop-blur-xl"
    >
      <div
        className="flex min-h-[80px] items-center
          justify-between gap-3 px-4
          sm:px-6 lg:px-8"
      >
        {/* Left Section */}
        <div className="flex min-w-0 items-center gap-3">

          {/* Mobile Navigation Button */}
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open admin navigation"
            className="flex h-10 w-10 shrink-0 items-center
              justify-center rounded-xl border border-border
              bg-cream text-coffee transition
              hover:border-coffee hover:text-espresso
              lg:hidden"
          >
            <Menu size={21} strokeWidth={1.8} />
          </button>

          {/* Page Title and Breadcrumb */}
          <div className="min-w-0">
            <h1
              className="truncate text-lg font-semibold
                tracking-tight text-espresso sm:text-xl"
            >
              {pageTitle}
            </h1>

            <nav
              aria-label="Breadcrumb"
              className="mt-1 flex items-center gap-1.5
                text-[11px] sm:text-xs"
            >
              <Link
                to="/admin"
                className="text-muted transition
                  hover:text-coffee"
              >
                Admin
              </Link>

              <ChevronRight
                size={12}
                className="shrink-0 text-coffee-light"
              />

              <span
                aria-current="page"
                className="truncate font-medium text-coffee"
              >
                {pageTitle}
              </span>
            </nav>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">

          {/* Current Date */}
          <div
            className="hidden items-center gap-2
              rounded-xl border border-border/70
              bg-cream/60 px-3.5 py-2.5 xl:flex"
          >
            <CalendarDays
              size={16}
              strokeWidth={1.7}
              className="text-coffee"
            />

            <span className="text-xs font-medium text-muted">
              {formattedDate}
            </span>
          </div>

          <div
            className="hidden h-9 w-px bg-border md:block"
          />

          {/* Administrator Dropdown */}
          <div
            ref={dropdownRef}
            className="relative"
          >
            <button
              ref={dropdownButtonRef}
              type="button"
              onClick={() =>
                setDropdownOpen((previous) => !previous)
              }
              aria-label="Administrator account options"
              aria-expanded={dropdownOpen}
              aria-controls="admin-account-dropdown"
              className={`flex items-center gap-2
                rounded-xl p-1.5 transition sm:gap-3 sm:p-2
                ${
                  dropdownOpen
                    ? "bg-cream"
                    : "hover:bg-cream/70"
                }`}
            >
              {/* Avatar */}
              <div
                className="relative flex h-10 w-10 shrink-0
                  items-center justify-center rounded-full
                  bg-coffee text-sm font-semibold
                  text-soft-white sm:h-11 sm:w-11"
              >
                {user?.profileImageUrl && !imageFailed ? (
                  <img
                    src={user.profileImageUrl}
                    alt={fullName}
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full rounded-full
                      object-cover"
                  />
                ) : (
                  initials
                )}

                <span
                  className="absolute -bottom-0.5 -right-0.5
                    h-3 w-3 rounded-full border-2
                    border-soft-white bg-sage"
                />
              </div>

              {/* Account Information */}
              <div className="hidden max-w-[160px] text-left md:block">
                <p
                  className="truncate text-xs font-semibold
                    text-espresso sm:text-[13px]"
                >
                  {fullName}
                </p>

                <div className="mt-1 flex items-center gap-1">
                  <ShieldCheck
                    size={12}
                    className="text-coffee-light"
                  />

                  <span className="text-[10px] text-muted">
                    Administrator
                  </span>
                </div>
              </div>

              <ChevronDown
                size={16}
                className={`shrink-0 text-coffee-light
                  transition-transform duration-200
                  ${dropdownOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Account Dropdown Panel */}
            {dropdownOpen && (
              <div
                id="admin-account-dropdown"
                className="absolute right-0 top-full mt-3
                  w-[270px] max-w-[calc(100vw-2rem)]
                  overflow-hidden rounded-2xl
                  border border-border bg-soft-white
                  shadow-premium"
              >
                {/* Dropdown Account Summary */}
                <div
                  className="border-b border-border
                    bg-cream/60 px-5 py-4"
                >
                  <p
                    className="truncate text-sm font-semibold
                      text-espresso"
                  >
                    {fullName}
                  </p>

                  <p
                    className="mt-1 truncate text-xs text-muted"
                    title={user?.email}
                  >
                    {user?.email || "Administrator account"}
                  </p>

                  <div
                    className="mt-3 inline-flex items-center
                      gap-1.5 rounded-full bg-coffee/10
                      px-2.5 py-1 text-[10px]
                      font-semibold text-coffee"
                  >
                    <ShieldCheck size={12} />
                    Administrator
                  </div>
                </div>

                {/* Navigation Actions */}
                <div className="space-y-1 p-2">
                  <Link
                    to="/admin"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3
                      rounded-xl px-3 py-3 text-xs
                      font-medium text-coffee transition
                      hover:bg-cream hover:text-espresso"
                  >
                    <LayoutDashboard
                      size={18}
                      strokeWidth={1.7}
                    />
                    Admin Dashboard
                  </Link>

                  <Link
                    to="/"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3
                      rounded-xl px-3 py-3 text-xs
                      font-medium text-coffee transition
                      hover:bg-cream hover:text-espresso"
                  >
                    <ExternalLink
                      size={18}
                      strokeWidth={1.7}
                    />
                    View Website
                  </Link>
                </div>

                {/* Logout */}
                <div className="border-t border-border p-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3
                      rounded-xl px-3 py-3 text-xs
                      font-medium text-danger transition
                      hover:bg-danger/10"
                  >
                    <LogOut size={18} strokeWidth={1.7} />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
