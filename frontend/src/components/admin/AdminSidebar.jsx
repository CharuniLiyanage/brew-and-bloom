
import { useEffect } from "react";
import {
  NavLink,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Coffee,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Lock,
  ExternalLink,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import adminNavigation from "../../constants/adminNavigation";
import useAuthStore from "../../store/authStore";

const AdminSidebar = ({
  collapsed = false,
  mobileOpen = false,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const fullName =
    [user?.firstName, user?.lastName]
      .filter(Boolean)
      .join(" ") || "Administrator";

  const initials =
    `${user?.firstName?.charAt(0) || ""}${
      user?.lastName?.charAt(0) || ""
    }`.toUpperCase() || "A";

  // Close mobile sidebar when the route changes.
  useEffect(() => {
    onCloseMobile?.();
  }, [location.pathname, onCloseMobile]);

  // Close mobile sidebar using the Escape key.
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseMobile?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [mobileOpen, onCloseMobile]);

  const handleLogout = () => {
    logout();
    onCloseMobile?.();
    navigate("/", { replace: true });
  };

  const renderSidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex h-full min-h-0 flex-col">

        {/* Brand Section */}
        <div
          className={`flex min-h-[88px] shrink-0 items-center
            border-b border-white/10
            ${
              isCollapsed
                ? "justify-center px-2"
                : "justify-between px-5"
            }`}
        >
          <Link
            to="/admin"
            aria-label="Brew and Bloom Admin Dashboard"
            className="flex min-w-0 items-center gap-3"
          >
            <div
              className="flex h-11 w-11 shrink-0 items-center
                justify-center rounded-xl bg-caramel/15"
            >
              <Coffee
                size={24}
                className="text-caramel"
                strokeWidth={1.8}
              />
            </div>

            {!isCollapsed && (
              <div className="min-w-0">
                <h1
                  className="whitespace-nowrap text-base
                    font-semibold tracking-tight text-soft-white"
                >
                  Brew & Bloom
                </h1>

                <p
                  className="mt-0.5 text-[9px] font-medium
                    uppercase tracking-[0.22em] text-caramel"
                >
                  Admin Portal
                </p>
              </div>
            )}
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="rounded-lg p-2 text-white/60
                transition hover:bg-white/10 hover:text-white"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Desktop Collapse Button */}
        {!isMobile && (
          <div
            className={`flex shrink-0 pt-4 ${
              isCollapsed
                ? "justify-center px-2"
                : "justify-end px-4"
            }`}
          >
            <button
              type="button"
              onClick={onToggleCollapse}
              title={
                isCollapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              aria-label={
                isCollapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              aria-expanded={!isCollapsed}
              className="flex h-9 w-9 items-center
                justify-center rounded-lg text-white/50
                transition hover:bg-white/10 hover:text-caramel"
            >
              {isCollapsed ? (
                <PanelLeftOpen size={19} />
              ) : (
                <PanelLeftClose size={19} />
              )}
            </button>
          </div>
        )}

        {/* Navigation */}
        <nav
          aria-label="Admin navigation"
          className={`min-h-0 flex-1 overflow-y-auto
            overflow-x-hidden py-5
            [scrollbar-width:thin]
            [scrollbar-color:#6F4E37_transparent]
            ${isCollapsed ? "px-3" : "px-4"}`}
        >
          {adminNavigation.map((section, sectionIndex) => (
            <div
              key={section.title}
              className={sectionIndex === 0 ? "" : "mt-7"}
            >
              {!isCollapsed ? (
                <p
                  className="mb-3 px-3 text-[10px] font-medium
                    uppercase tracking-[0.16em] text-white/40"
                >
                  {section.title}
                </p>
              ) : (
                sectionIndex !== 0 && (
                  <div className="mx-2 mb-4 border-t border-white/10" />
                )
              )}

              <div className="space-y-1.5">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  const baseClasses = `
                    group flex min-h-[45px] w-full items-center
                    rounded-xl text-[13px] transition-all
                    duration-200
                    ${
                      isCollapsed
                        ? "justify-center px-2"
                        : "gap-3 px-3"
                    }
                  `;

                  // Future modules remain visible but disabled.
                  if (!item.available) {
                    return (
                      <div
                        key={item.path}
                        aria-disabled="true"
                        aria-label={`${item.label}, coming soon`}
                        title={`${item.label} — Coming soon`}
                        className={`${baseClasses}
                          cursor-not-allowed text-white/30`}
                      >
                        <Icon
                          size={19}
                          strokeWidth={1.7}
                          className="shrink-0"
                        />

                        {!isCollapsed && (
                          <>
                            <span className="flex-1 truncate">
                              {item.label}
                            </span>

                            <Lock
                              size={12}
                              className="shrink-0 text-white/20"
                            />
                          </>
                        )}
                      </div>
                    );
                  }

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      title={
                        isCollapsed ? item.label : undefined
                      }
                      aria-label={item.label}
                      onClick={
                        isMobile ? onCloseMobile : undefined
                      }
                      className={({ isActive }) =>
                        `${baseClasses} ${
                          isActive
                            ? `bg-caramel font-semibold
                               text-espresso
                               shadow-[0_4px_16px_rgba(198,142,88,0.15)]`
                            : `font-medium text-white/70
                               hover:bg-white/[0.07]
                               hover:text-soft-white`
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={19}
                            strokeWidth={isActive ? 2 : 1.7}
                            className="shrink-0"
                          />

                          {!isCollapsed && (
                            <>
                              <span className="flex-1 truncate">
                                {item.label}
                              </span>

                              {isActive && (
                                <span
                                  className="h-1.5 w-1.5 shrink-0
                                    rounded-full bg-espresso"
                                />
                              )}
                            </>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Administrator Account */}
        <div
          className={`shrink-0 border-t border-white/10
            bg-black/10 py-4
            ${isCollapsed ? "px-3" : "px-4"}`}
        >
          <div
            className={`mb-4 flex items-center rounded-xl
              bg-white/[0.05] py-3
              ${
                isCollapsed
                  ? "justify-center px-1"
                  : "gap-3 px-3"
              }`}
          >
            <div
              className="relative flex h-10 w-10 shrink-0
                items-center justify-center rounded-full
                bg-coffee text-sm font-semibold text-soft-white"
              title={fullName}
            >
              {user?.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                initials
              )}

              <span
                className="absolute -bottom-0.5 -right-0.5
                  h-3 w-3 rounded-full border-2
                  border-espresso bg-sage"
              />
            </div>

            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-xs font-semibold
                    text-soft-white"
                  title={fullName}
                >
                  {fullName}
                </p>

                <div className="mt-1 flex items-center gap-1">
                  <ShieldCheck
                    size={12}
                    className="shrink-0 text-caramel"
                  />

                  <span className="text-[10px] text-white/50">
                    Administrator
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* View Public Website */}
          <Link
            to="/"
            title="View Website"
            aria-label="View public website"
            className={`flex min-h-[42px] items-center
              rounded-xl text-xs font-medium text-white/60
              transition hover:bg-white/[0.07]
              hover:text-soft-white
              ${
                isCollapsed
                  ? "justify-center"
                  : "gap-3 px-3"
              }`}
          >
            <ExternalLink size={18} strokeWidth={1.7} />

            {!isCollapsed && <span>View Website</span>}
          </Link>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className={`mt-1 flex min-h-[42px] w-full
              items-center rounded-xl text-xs font-medium
              text-caramel transition
              hover:bg-caramel/10
              ${
                isCollapsed
                  ? "justify-center"
                  : "gap-3 px-3"
              }`}
          >
            <LogOut size={18} strokeWidth={1.7} />

            {!isCollapsed && <span>Logout</span>}
          </button>

          {!isCollapsed && (
            <p
              className="mt-4 text-center text-[9px]
                tracking-wide text-white/25"
            >
              Brew & Bloom · Admin Portal
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden
          h-dvh flex-col bg-espresso
          transition-[width] duration-300 ease-in-out
          lg:flex
          ${collapsed ? "w-[88px]" : "w-[280px]"}`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close mobile navigation"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/50
            backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        aria-label="Mobile admin navigation"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-50
          h-dvh w-[280px] max-w-[85vw] bg-espresso
          shadow-2xl transition-transform duration-300
          ease-in-out lg:hidden
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
      >
        {renderSidebarContent(true)}
      </aside>
    </>
  );
};

export default AdminSidebar;
