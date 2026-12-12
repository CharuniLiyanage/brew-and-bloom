
import {
  LayoutDashboard,
  Layers3,
  Coffee,
  SlidersHorizontal,
  ClipboardList,
  CalendarDays,
  Armchair,
  Package,
  Users,
  Star,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";

export const adminNavigation = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/admin",
        icon: LayoutDashboard,
        end: true,
        available: true,
      },
    ],
  },
  {
    title: "Menu Management",
    items: [
      {
        label: "Categories",
        path: "/admin/categories",
        icon: Layers3,
        available: true,
      },
      {
        label: "Products",
        path: "/admin/products",
        icon: Coffee,
        available: true,
      },
      {
        label: "Customization",
        path: "/admin/customization",
        icon: SlidersHorizontal,
        available: true,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        label: "Orders",
        path: "/admin/orders",
        icon: ClipboardList,
        available: false,
      },
      {
        label: "Reservations",
        path: "/admin/reservations",
        icon: CalendarDays,
        available: false,
      },
      {
        label: "Tables",
        path: "/admin/tables",
        icon: Armchair,
        available: false,
      },
      {
        label: "Inventory",
        path: "/admin/inventory",
        icon: Package,
        available: false,
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        label: "Users & Staff",
        path: "/admin/users",
        icon: Users,
        available: false,
      },
      {
        label: "Reviews",
        path: "/admin/reviews",
        icon: Star,
        available: false,
      },
      {
        label: "Reports",
        path: "/admin/reports",
        icon: ChartNoAxesCombined,
        available: false,
      },
      {
        label: "Settings",
        path: "/admin/settings",
        icon: Settings,
        available: false,
      },
    ],
  },
];

export const getAdminPageTitle = (pathname) => {
  const navigationItems = adminNavigation.flatMap(
    (section) => section.items
  );

  const matchedItem = navigationItems
    .filter((item) =>
      item.end
        ? pathname === item.path
        : pathname === item.path ||
          pathname.startsWith(`${item.path}/`)
    )
    .sort((a, b) => b.path.length - a.path.length)[0];

  return matchedItem?.label || "Admin Portal";
};

export default adminNavigation;
