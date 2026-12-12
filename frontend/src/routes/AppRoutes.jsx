import { Routes, Route } from "react-router-dom";

// Layouts

import PublicLayout from "../layouts/PublicLayout";
import AuthLayout from "../layouts/AuthLayout";
import AdminLayout from "../layouts/AdminLayout";
import StaffLayout from "../layouts/StaffLayout";
import KioskLayout from "../layouts/KioskLayout";
import KioskExperienceLayout from "../layouts/KioskExperienceLayout";

// Public Pages

import HomePage from "../pages/public/HomePage";
import MenuPage from "../pages/public/MenuPage";
import NotFoundPage from "../pages/public/NotFoundPage";
import UnauthorizedPage from "../pages/public/UnauthorizedPage";
import CustomizePage from "../pages/public/CustomizePage";
import CartPage from "../pages/public/CartPage";

// Authentication

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

// Customer Pages

import ProfilePage from "../pages/customer/ProfilePage";

// Admin Pages

import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import AdminCategoriesPage from "../pages/admin/AdminCategoriesPage";
import AdminProductsPage from "../pages/admin/AdminProductsPage";
import AdminCustomizationPage from "../pages/admin/AdminCustomizationPage";
import AdminTablesPage from "../pages/admin/AdminTablesPage";
import AdminTableSessionsPage from "../pages/admin/AdminTableSessionsPage";

// Kiosk Pages

import DevicePairingPage from "../pages/kiosk/DevicePairingPage";
import KioskWelcomePage from "../pages/kiosk/KioskWelcomePage";
import KioskMenuPage from "../pages/kiosk/KioskMenuPage";
import KioskCustomizePage from "../pages/kiosk/KioskCustomizePage";
import KioskCartPage from "../pages/kiosk/KioskCartPage";

// Common

import PlaceholderPage from "../components/common/PlaceholderPage";

// Route Guards

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import DeviceProtectedRoute from "../pages/kiosk/DeviceProtectedRoute";
import KioskSessionProtectedRoute from "../pages/kiosk/KioskSessionProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>

      {/* Public Website */}

      <Route element={<PublicLayout />}>

        <Route
          index
          element={<HomePage />}
        />

        <Route
          path="menu"
          element={<MenuPage />}
        />

        <Route
          path="customize"
          element={<CustomizePage />}
        />

        <Route
          path="reservations"
          element={
            <PlaceholderPage title="Reserve a Table" />
          }
        />

        <Route
          path="about"
          element={
            <PlaceholderPage title="About Us" />
          }
        />

        <Route
          path="contact"
          element={
            <PlaceholderPage title="Contact Us" />
          }
        />

        {/* Customer Protected Pages */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["CUSTOMER"]}
            />
          }
        >

          <Route
            path="cart"
            element={<CartPage />}
          />

          <Route
            path="profile"
            element={<ProfilePage />}
          />

          <Route
            path="orders"
            element={
              <PlaceholderPage title="My Orders" />
            }
          />

        </Route>

      </Route>

      {/* Authentication */}

      <Route element={<GuestRoute />}>

        <Route element={<AuthLayout />}>

          <Route
            path="login"
            element={<LoginPage />}
          />

          <Route
            path="register"
            element={<RegisterPage />}
          />

        </Route>

      </Route>

      {/* Admin Portal */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={["ADMIN"]}
          />
        }
      >

        <Route
          path="admin"
          element={<AdminLayout />}
        >

          <Route
            index
            element={<AdminDashboardPage />}
          />

          <Route
            path="categories"
            element={<AdminCategoriesPage />}
          />

          <Route
            path="products"
            element={<AdminProductsPage />}
          />

          <Route
            path="customization"
            element={<AdminCustomizationPage />}
          />

          <Route
            path="tables"
            element={<AdminTablesPage />}
          />

          <Route
            path="table-sessions"
            element={<AdminTableSessionsPage />}
          />

          <Route
            path="*"
            element={
              <PlaceholderPage title="Coming Soon" />
            }
          />

        </Route>

      </Route>

      {/* Staff Portal */}

      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              "ADMIN",
              "CASHIER",
              "BARISTA",
              "WAITER",
            ]}
          />
        }
      >

        <Route
          path="staff"
          element={<StaffLayout />}
        >

          {/* Cashier */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={[
                  "CASHIER",
                  "ADMIN",
                ]}
              />
            }
          >

            <Route
              path="cashier"
              element={
                <PlaceholderPage title="Cashier Dashboard" />
              }
            />

          </Route>

          {/* Barista */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={[
                  "BARISTA",
                  "ADMIN",
                ]}
              />
            }
          >

            <Route
              path="barista"
              element={
                <PlaceholderPage title="Barista Dashboard" />
              }
            />

          </Route>

          {/* Waiter */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={[
                  "WAITER",
                  "ADMIN",
                ]}
              />
            }
          >

            <Route
              path="waiter"
              element={
                <PlaceholderPage title="Waiter Dashboard" />
              }
            />

          </Route>

        </Route>

      </Route>

      {/* Smart Table Kiosk */}

      <Route
        path="kiosk"
        element={<KioskLayout />}
      >

        {/* Device Pairing */}

        <Route
          path="pair"
          element={<DevicePairingPage />}
        />

        {/* Authenticated Table Device */}

        <Route element={<DeviceProtectedRoute />}>

          <Route
            index
            element={<KioskWelcomePage />}
          />

          {/* Active Table Session Required */}

          <Route
            element={<KioskSessionProtectedRoute />}
          >

            <Route
              element={<KioskExperienceLayout />}
            >

              <Route
                path="menu"
                element={<KioskMenuPage />}
              />

              <Route
                path="customize"
                element={<KioskCustomizePage />}
              />

              <Route
                path="cart"
                element={<KioskCartPage />}
              />

            </Route>

          </Route>

        </Route>

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Route>

      {/* Unauthorized */}

      <Route
        path="unauthorized"
        element={<UnauthorizedPage />}
      />

      {/* Not Found */}

      <Route
        path="*"
        element={<NotFoundPage />}
      />

    </Routes>
  );
}