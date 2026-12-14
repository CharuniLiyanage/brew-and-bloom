import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Layouts

import PublicLayout from "../layouts/PublicLayout";
import AuthLayout from "../layouts/AuthLayout";
import AdminLayout from "../layouts/AdminLayout";
import StaffLayout from "../layouts/StaffLayout";
import KioskLayout from "../layouts/KioskLayout";
import KioskExperienceLayout from "../layouts/KioskExperienceLayout";

// Public Pages

import HomePage from "../pages/public/HomePage";
import DigitalReceiptPage from "../pages/public/DigitalReceiptPage";
import MenuPage from "../pages/public/MenuPage";
import NotFoundPage from "../pages/public/NotFoundPage";
import UnauthorizedPage from "../pages/public/UnauthorizedPage";

// Authentication

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

// Customer Pages

import ProfilePage from "../pages/customer/ProfilePage";
import ReservationPage from "../pages/customer/ReservationPage";
import MyReservationsPage from "../pages/customer/MyReservationsPage";

// Admin Pages

import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import AdminReviewsPage from "../pages/admin/AdminReviewsPage";
import AdminCategoriesPage from "../pages/admin/AdminCategoriesPage";
import AdminProductsPage from "../pages/admin/AdminProductsPage";
import AdminCustomizationPage from "../pages/admin/AdminCustomizationPage";
import AdminTablesPage from "../pages/admin/AdminTablesPage";
import AdminTableSessionsPage from "../pages/admin/AdminTableSessionsPage";
import AdminReservationsPage from "../pages/admin/AdminReservationsPage";

// Staff Pages

import StaffOrdersPage from "../pages/staff/StaffOrdersPage";
import StaffBillsPage from "../pages/staff/StaffBillsPage";

// Kiosk Pages

import DevicePairingPage from "../pages/kiosk/DevicePairingPage";
import KioskWelcomePage from "../pages/kiosk/KioskWelcomePage";
import KioskMenuPage from "../pages/kiosk/KioskMenuPage";
import KioskCustomizePage from "../pages/kiosk/KioskCustomizePage";
import KioskCartPage from "../pages/kiosk/KioskCartPage";
import KioskOrdersPage from "../pages/kiosk/KioskOrdersPage";
import KioskBillPage from "../pages/kiosk/KioskBillPage";
import KioskPaymentSuccessPage from "../pages/kiosk/KioskPaymentSuccessPage";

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

      {/* ========================================
          STANDALONE DIGITAL RECEIPT
      ======================================== */}

      <Route
        path="receipt"
        element={<DigitalReceiptPage />}
      />

      {/* ========================================
          PUBLIC WEBSITE
      ======================================== */}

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
          path="about"
          element={
            <Navigate to="/#our-story" replace />
          }
        />

        <Route
          path="contact"
          element={
            <Navigate to="/#visit-us" replace />
          }
        />

        {/* Retired Public Ordering Routes */}

        <Route
          path="customize"
          element={
            <Navigate to="/menu" replace />
          }
        />

        <Route
          path="cart"
          element={
            <Navigate to="/menu" replace />
          }
        />

        <Route
          path="orders"
          element={
            <Navigate to="/menu" replace />
          }
        />

        {/* ========================================
            CUSTOMER PROTECTED PAGES
        ======================================== */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["CUSTOMER"]}
            />
          }
        >

          <Route
            path="profile"
            element={<ProfilePage />}
          />

          <Route
            path="reservations"
            element={<ReservationPage />}
          />

          <Route
            path="my-reservations"
            element={<MyReservationsPage />}
          />

        </Route>

      </Route>

      {/* ========================================
          AUTHENTICATION
      ======================================== */}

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

      {/* ========================================
          ADMIN PORTAL
      ======================================== */}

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
            path="reviews"
            element={<AdminReviewsPage />}
          />

          <Route
            path="orders"
            element={<StaffOrdersPage />}
          />

          <Route
            path="bills"
            element={<StaffBillsPage />}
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

          {/* Reservation Management */}

          <Route
            path="reservations"
            element={<AdminReservationsPage />}
          />

          <Route
            path="*"
            element={
              <PlaceholderPage title="Coming Soon" />
            }
          />

        </Route>

      </Route>

      {/* ========================================
          STAFF PORTAL
      ======================================== */}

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

          <Route
            index
            element={
              <Navigate to="orders" replace />
            }
          />

          <Route
            path="orders"
            element={<StaffOrdersPage />}
          />

          {/* Staff Billing */}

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
              path="bills"
              element={<StaffBillsPage />}
            />

          </Route>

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
                <Navigate
                  to="/staff/orders"
                  replace
                />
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
                <Navigate
                  to="/staff/orders"
                  replace
                />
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
                <Navigate
                  to="/staff/orders"
                  replace
                />
              }
            />

          </Route>

        </Route>

      </Route>

      {/* ========================================
          SMART TABLE KIOSK
      ======================================== */}

      <Route
        path="kiosk"
        element={<KioskLayout />}
      >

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

          <Route
            path="payment-success"
            element={<KioskPaymentSuccessPage />}
          />

          {/* Active Table Session Required */}

          <Route
            element={<KioskSessionProtectedRoute />}
          >

            <Route element={<KioskExperienceLayout />}>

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

              <Route
                path="orders"
                element={<KioskOrdersPage />}
              />

              <Route
                path="bill"
                element={<KioskBillPage />}
              />

            </Route>

          </Route>

        </Route>

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Route>

      {/* ========================================
          UNAUTHORIZED
      ======================================== */}

      <Route
        path="unauthorized"
        element={<UnauthorizedPage />}
      />

      {/* ========================================
          NOT FOUND
      ======================================== */}

      <Route
        path="*"
        element={<NotFoundPage />}
      />

    </Routes>
  );
}