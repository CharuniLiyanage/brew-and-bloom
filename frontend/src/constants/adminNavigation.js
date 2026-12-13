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
  Activity,
  ReceiptText,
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
        available: true,
      },
      {
        label: "Billing & Payments",
        path: "/admin/bills",
        icon: ReceiptText,
        available: true,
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
        available: true,
      },
      {
        label: "Table Sessions",
        path: "/admin/table-sessions",
        icon: Activity,
        available: true,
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
        available: true,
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

export function getAdminPageTitle(pathname) {
  const items = adminNavigation.flatMap(
    (section) => section.items
  );

  const match = items
    .filter((item) =>
      item.end
        ? pathname === item.path
        : pathname === item.path ||
          pathname.startsWith(`${item.path}/`)
    )
    .sort(
      (first, second) =>
        second.path.length - first.path.length
    )[0];

  return match?.label || "Admin Portal";
}

export default adminNavigation;