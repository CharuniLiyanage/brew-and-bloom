
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

const SIDEBAR_STORAGE_KEY =
  "brew-and-bloom-admin-sidebar-collapsed";

const getInitialSidebarState = () => {
  try {
    return (
      localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true"
    );
  } catch {
    return false;
  }
};

const AdminLayout = () => {
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(
    getInitialSidebarState
  );

  const [mobileOpen, setMobileOpen] = useState(false);

  const previousFocusRef = useRef(null);

  // Toggle desktop sidebar.
  const handleToggleCollapse = useCallback(() => {
    setCollapsed((previous) => !previous);
  }, []);

  // Open mobile navigation.
  const handleOpenMobile = useCallback(() => {
    previousFocusRef.current = document.activeElement;
    setMobileOpen(true);
  }, []);

  // Close mobile navigation.
  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  // Remember desktop sidebar preference.
  useEffect(() => {
    try {
      localStorage.setItem(
        SIDEBAR_STORAGE_KEY,
        String(collapsed)
      );
    } catch {
      // Sidebar still works if browser storage is unavailable.
    }
  }, [collapsed]);

  // Close mobile navigation when the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close mobile navigation when switching to desktop.
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1024px)"
    );

    const handleScreenChange = (event) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };

    mediaQuery.addEventListener(
      "change",
      handleScreenChange
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleScreenChange
      );
    };
  }, []);

  // Lock body scrolling and manage mobile drawer focus.
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const drawer = document.querySelector(
      'aside[aria-label="Mobile admin navigation"]'
    );

    const getFocusableElements = () => {
      if (!drawer) return [];

      return Array.from(
        drawer.querySelectorAll(
          'a[href], button:not([disabled]), ' +
          'input:not([disabled]), ' +
          'select:not([disabled]), ' +
          'textarea:not([disabled]), ' +
          '[tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) => element.getClientRects().length > 0
      );
    };

    const focusFrame = window.requestAnimationFrame(() => {
      const closeButton = drawer?.querySelector(
        'button[aria-label="Close navigation"]'
      );

      if (closeButton) {
        closeButton.focus();
      } else {
        getFocusableElements()[0]?.focus();
      }
    });

    // Keep keyboard focus inside the open mobile drawer.
    const handleFocusTrap = (event) => {
      if (event.key !== "Tab") return;

      const elements = getFocusableElements();

      if (elements.length === 0) return;

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];

      const focusIsOutside = !drawer?.contains(
        document.activeElement
      );

      if (focusIsOutside) {
        event.preventDefault();

        if (event.shiftKey) {
          lastElement.focus();
        } else {
          firstElement.focus();
        }

        return;
      }

      if (
        event.shiftKey &&
        document.activeElement === firstElement
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener(
      "keydown",
      handleFocusTrap
    );

    return () => {
      window.cancelAnimationFrame(focusFrame);

      document.body.style.overflow = previousOverflow;

      document.removeEventListener(
        "keydown",
        handleFocusTrap
      );

      const previousFocus = previousFocusRef.current;

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected &&
        previousFocus.getClientRects().length > 0
      ) {
        previousFocus.focus();
      }

      previousFocusRef.current = null;
    };
  }, [mobileOpen]);

  return (
    <div
      className="min-h-dvh bg-cream
        font-sans text-espresso"
    >
      {/* Shared Admin Sidebar */}
      <AdminSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={handleToggleCollapse}
        onCloseMobile={handleCloseMobile}
      />

      {/* Main Admin Workspace */}
      <div
        inert={mobileOpen}
        className={`flex min-h-dvh min-w-0 flex-col
          transition-[padding-left] duration-300
          ease-in-out motion-reduce:transition-none
          ${
            collapsed
              ? "lg:pl-[88px]"
              : "lg:pl-[280px]"
          }`}
      >
        {/* Shared Admin Header */}
        <AdminHeader
          onOpenMobile={handleOpenMobile}
        />

        {/* Dynamic Admin Page Content */}
        <main
          id="admin-main-content"
          className="min-w-0 flex-1 px-4 py-5
            sm:px-6 sm:py-7 lg:px-8 lg:py-8"
        >
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>

        {/* Admin Footer */}
        <footer
          className="border-t border-border/70
            bg-soft-white/60 px-4 py-4
            sm:px-6 lg:px-8"
        >
          <div
            className="mx-auto flex w-full max-w-[1600px]
              flex-col items-center justify-between
              gap-2 text-center sm:flex-row sm:text-left"
          >
            <p className="text-[11px] text-muted">
              &copy; {new Date().getFullYear()} Brew & Bloom.
              All rights reserved.
            </p>

            <p
              className="text-[11px] font-medium
                text-coffee-light"
            >
              Smart Coffee Shop Management System
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
