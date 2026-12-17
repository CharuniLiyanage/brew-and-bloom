import { NavLink, useLocation } from "react-router-dom";

import {
  House,
  Utensils,
  ShoppingBag,
  ClipboardList,
  BellRing,
} from "lucide-react";

import useKioskCartStore from "../../store/kioskCartStore";

const navigationItems = [
  {
    label: "Home",
    path: "/kiosk",
    icon: House,
    end: true,
    available: true,
  },
  {
    label: "Menu",
    path: "/kiosk/menu",
    icon: Utensils,
    available: true,
  },
  {
    label: "Cart",
    path: "/kiosk/cart",
    icon: ShoppingBag,
    available: true,
  },
  {
    label: "Orders",
    path: "/kiosk/orders",
    icon: ClipboardList,
    available: true,
  },
  {
    label: "Waiter",
    icon: BellRing,
    available: false,
  },
];

export default function KioskNavigation() {
  const { pathname } = useLocation();
  const totalQuantity = useKioskCartStore(
    (state) => state.cart.totalQuantity
  );

  const hasLoaded = useKioskCartStore(
    (state) => state.hasLoaded
  );

  const needsRefresh = useKioskCartStore(
    (state) => state.needsRefresh
  );

  const showCartCount =
    hasLoaded &&
    !needsRefresh &&
    totalQuantity > 0;

  return (
    <nav
      aria-label="Smart table navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#2D1B14] px-2 pb-[env(safe-area-inset-bottom)] text-white shadow-[0_-8px_30px_rgba(45,27,20,0.15)]"
    >
      <div className="mx-auto grid max-w-4xl grid-cols-5 gap-1 py-2 md:gap-3">

        {navigationItems.map((item) => {
          const Icon = item.icon;

          if (!item.available) {
            return (
              <button
                key={item.label}
                type="button"
                disabled
                title="Coming soon"
                className="flex min-h-[68px] cursor-not-allowed flex-col items-center justify-center gap-1 rounded-2xl text-white/35 md:min-h-[76px]"
              >
                <Icon size={23} />

                <span className="text-[11px] font-medium md:text-sm">
                  {item.label}
                </span>

                <span className="text-[8px] md:text-[10px]">
                  Coming soon
                </span>
              </button>
            );
          }

          return (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `relative flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl transition-all duration-200 md:min-h-[76px] ${
                  (isActive || (item.label === "Menu" && pathname === "/kiosk/customize"))
                    ? "bg-[#C68E58]/15 text-[#E5B98E]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon
                      size={25}
                      strokeWidth={isActive ? 2.4 : 1.8}
                    />

                    {item.label === "Cart" &&
                      showCartCount && (
                        <span key={totalQuantity} aria-live="polite" className="kiosk-count-pop absolute -right-3 -top-2 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#C68E58] px-1 text-[10px] font-bold text-[#2D1B14]">
                          {totalQuantity > 99
                            ? "99+"
                            : totalQuantity}
                        </span>
                      )}
                  </div>

                  <span className="text-[11px] font-medium md:text-sm">
                    {item.label}
                  </span>

                  {(isActive || (item.label === "Menu" && pathname === "/kiosk/customize")) && (
                    <span className="absolute bottom-1 h-1 w-5 rounded-full bg-[#C68E58]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}

      </div>
    </nav>
  );
}