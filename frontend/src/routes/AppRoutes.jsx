
import { Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import AuthLayout from "../layouts/AuthLayout";
import AdminLayout from "../layouts/AdminLayout";
import StaffLayout from "../layouts/StaffLayout";
import KioskLayout from "../layouts/KioskLayout";

import HomePage from "../pages/public/HomePage";
import NotFoundPage from "../pages/public/NotFoundPage";

import PlaceholderPage from "../components/common/PlaceholderPage";

export default function AppRoutes() {
  return (
    <Routes>

      {/* Public and customer routes */}
      <Route element={<PublicLayout />}>

        <Route index element={<HomePage />} />

        <Route
          path="menu"
          element={<PlaceholderPage title="Our Menu" />}
        />

        <Route
          path="customize"
          element={<PlaceholderPage title="Craft Your Coffee" />}
        />

        <Route
          path="reservations"
          element={<PlaceholderPage title="Reserve a Table" />}
        />

        <Route
          path="about"
          element={<PlaceholderPage title="Our Story" />}
        />

        <Route
          path="contact"
          element={<PlaceholderPage title="Contact Us" />}
        />

        <Route
          path="profile"
          element={<PlaceholderPage title="My Profile" />}
        />

        <Route
          path="cart"
          element={<PlaceholderPage title="Shopping Cart" />}
        />

        <Route
          path="orders"
          element={<PlaceholderPage title="My Orders" />}
        />

      </Route>

      {/* Authentication routes */}
      <Route element={<AuthLayout />}>

        <Route
          path="login"
          element={<PlaceholderPage title="Welcome Back" />}
        />

        <Route
          path="register"
          element={<PlaceholderPage title="Create Account" />}
        />

      </Route>

      {/* Admin routes */}
      <Route path="admin" element={<AdminLayout />}>

        <Route
          index
          element={<PlaceholderPage title="Admin Dashboard" />}
        />

      </Route>

      {/* Staff routes */}
      <Route path="staff" element={<StaffLayout />}>

        <Route
          path="cashier"
          element={<PlaceholderPage title="Cashier Dashboard" />}
        />

        <Route
          path="barista"
          element={<PlaceholderPage title="Barista Dashboard" />}
        />

        <Route
          path="waiter"
          element={<PlaceholderPage title="Waiter Dashboard" />}
        />

      </Route>

      {/* Smart table routes */}
      <Route path="kiosk" element={<KioskLayout />}>

        <Route
          path=":tableId"
          element={<PlaceholderPage title="Smart Table Ordering" />}
        />

      </Route>

      {/* Invalid routes */}
      <Route path="*" element={<NotFoundPage />} />

    </Routes>
  );
}
