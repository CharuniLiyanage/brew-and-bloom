import { lazy, Suspense } from "react";

import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import HomePage from "../pages/public/HomePage";
import PlaceholderPage from "../components/common/PlaceholderPage";
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import DeviceProtectedRoute from "../pages/kiosk/DeviceProtectedRoute";
import KioskSessionProtectedRoute from "../pages/kiosk/KioskSessionProtectedRoute";

// Layouts

const AuthLayout = lazy(() => import("../layouts/AuthLayout"));
const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const StaffLayout = lazy(() => import("../layouts/StaffLayout"));
const KioskLayout = lazy(() => import("../layouts/KioskLayout"));
const KioskExperienceLayout = lazy(() => import("../layouts/KioskExperienceLayout"));

// Public Pages

const DigitalReceiptPage = lazy(() => import("../pages/public/DigitalReceiptPage"));
const MenuPage = lazy(() => import("../pages/public/MenuPage"));
const NotFoundPage = lazy(() => import("../pages/public/NotFoundPage"));
const UnauthorizedPage = lazy(() => import("../pages/public/UnauthorizedPage"));

// Authentication

const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("../pages/auth/RegisterPage"));

// Customer Pages

const ProfilePage = lazy(() => import("../pages/customer/ProfilePage"));
const ReservationPage = lazy(() => import("../pages/customer/ReservationPage"));
const MyReservationsPage = lazy(() => import("../pages/customer/MyReservationsPage"));

// Admin Pages

const AdminReportsPage = lazy(() => import("../pages/admin/AdminReportsPage"));
const AdminInventoryPage = lazy(() => import("../pages/admin/AdminInventoryPage"));
const AdminDashboardPage = lazy(() => import("../pages/admin/AdminDashboardPage"));
const AdminReviewsPage = lazy(() => import("../pages/admin/AdminReviewsPage"));
const AdminCategoriesPage = lazy(() => import("../pages/admin/AdminCategoriesPage"));
const AdminProductsPage = lazy(() => import("../pages/admin/AdminProductsPage"));
const AdminCustomizationPage = lazy(() => import("../pages/admin/AdminCustomizationPage"));
const AdminTablesPage = lazy(() => import("../pages/admin/AdminTablesPage"));
const AdminTableSessionsPage = lazy(() => import("../pages/admin/AdminTableSessionsPage"));
const AdminReservationsPage = lazy(() => import("../pages/admin/AdminReservationsPage"));
const AdminUsersPage = lazy(() => import("../pages/admin/AdminUsersPage"));
const AdminStaffPage = lazy(() => import("../pages/admin/AdminStaffPage"));
const AdminSettingsPage = lazy(() => import("../pages/admin/AdminSettingsPage"));

// Staff Pages

const StaffOrdersPage = lazy(() => import("../pages/staff/StaffOrdersPage"));
const StaffBillsPage = lazy(() => import("../pages/staff/StaffBillsPage"));

// Kiosk Pages

const DevicePairingPage = lazy(() => import("../pages/kiosk/DevicePairingPage"));
const KioskWelcomePage = lazy(() => import("../pages/kiosk/KioskWelcomePage"));
const KioskMenuPage = lazy(() => import("../pages/kiosk/KioskMenuPage"));
const KioskCustomizePage = lazy(() => import("../pages/kiosk/KioskCustomizePage"));
const KioskCartPage = lazy(() => import("../pages/kiosk/KioskCartPage"));
const KioskOrdersPage = lazy(() => import("../pages/kiosk/KioskOrdersPage"));
const KioskBillPage = lazy(() => import("../pages/kiosk/KioskBillPage"));
const KioskPaymentSuccessPage = lazy(() => import("../pages/kiosk/KioskPaymentSuccessPage"));


// A boundary for each lazy route keeps the parent navigation, kiosk session
// initializer and staff notification layout mounted while a child page loads.
function RouteLoading() {
  return (
    <div
      role="status"
      className="flex min-h-[45vh] items-center justify-center gap-3 p-6 text-[#6F4E37]"
    >
      <span
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent"
      />
      <span className="text-sm font-medium">Loading...</span>
    </div>
  );
}

function LazyRoute({ component: Component }) {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Component />
    </Suspense>
  );
}

export default function AppRoutes() {
  return (
    <Routes>

      {/* ========================================
          STANDALONE DIGITAL RECEIPT
      ======================================== */}

      <Route
        path="receipt"
        element={<LazyRoute component={DigitalReceiptPage} />}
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
          element={<LazyRoute component={MenuPage} />}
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
            element={<LazyRoute component={ProfilePage} />}
          />

          <Route
            path="reservations"
            element={<LazyRoute component={ReservationPage} />}
          />

          <Route
            path="my-reservations"
            element={<LazyRoute component={MyReservationsPage} />}
          />

        </Route>

      </Route>

      {/* ========================================
          AUTHENTICATION
      ======================================== */}

      <Route element={<GuestRoute />}>

        <Route element={<LazyRoute component={AuthLayout} />}>

          <Route
            path="login"
            element={<LazyRoute component={LoginPage} />}
          />

          <Route
            path="register"
            element={<LazyRoute component={RegisterPage} />}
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
          element={<LazyRoute component={AdminLayout} />}
        >

          <Route
            index
            element={<LazyRoute component={AdminDashboardPage} />}
          />

          <Route
            path="reviews"
            element={<LazyRoute component={AdminReviewsPage} />}
          />

          <Route
            path="orders"
            element={<LazyRoute component={StaffOrdersPage} />}
          />

          <Route
            path="bills"
            element={<LazyRoute component={StaffBillsPage} />}
          />

          <Route
            path="categories"
            element={<LazyRoute component={AdminCategoriesPage} />}
          />

          <Route
            path="products"
            element={<LazyRoute component={AdminProductsPage} />}
          />

          <Route
            path="customization"
            element={<LazyRoute component={AdminCustomizationPage} />}
          />

          <Route
            path="tables"
            element={<LazyRoute component={AdminTablesPage} />}
          />

          <Route
            path="table-sessions"
            element={<LazyRoute component={AdminTableSessionsPage} />}
          />

          <Route path="reports" element={<LazyRoute component={AdminReportsPage} />} />
          <Route path="inventory" element={<LazyRoute component={AdminInventoryPage} />} />

          {/* Reservation Management */}

          <Route
            path="reservations"
            element={<LazyRoute component={AdminReservationsPage} />}
          />

          <Route path="users" element={<LazyRoute component={AdminUsersPage} />} />
          <Route path="users/staff" element={<LazyRoute component={AdminStaffPage} />} />
          <Route path="settings" element={<LazyRoute component={AdminSettingsPage} />} />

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
          element={<LazyRoute component={StaffLayout} />}
        >

          <Route
            index
            element={
              <Navigate to="orders" replace />
            }
          />

          <Route
            path="orders"
            element={<LazyRoute component={StaffOrdersPage} />}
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
              element={<LazyRoute component={StaffBillsPage} />}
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
        element={<LazyRoute component={KioskLayout} />}
      >

        <Route
          path="pair"
          element={<LazyRoute component={DevicePairingPage} />}
        />

        {/* Authenticated Table Device */}

        <Route element={<DeviceProtectedRoute />}>

          <Route
            index
            element={<LazyRoute component={KioskWelcomePage} />}
          />

          <Route
            path="payment-success"
            element={<LazyRoute component={KioskPaymentSuccessPage} />}
          />

          {/* Active Table Session Required */}

          <Route
            element={<KioskSessionProtectedRoute />}
          >

            <Route element={<LazyRoute component={KioskExperienceLayout} />}>

              <Route
                path="menu"
                element={<LazyRoute component={KioskMenuPage} />}
              />

              <Route
                path="customize"
                element={<LazyRoute component={KioskCustomizePage} />}
              />

              <Route
                path="cart"
                element={<LazyRoute component={KioskCartPage} />}
              />

              <Route
                path="orders"
                element={<LazyRoute component={KioskOrdersPage} />}
              />

              <Route
                path="bill"
                element={<LazyRoute component={KioskBillPage} />}
              />

            </Route>

          </Route>

        </Route>

        <Route
          path="*"
          element={<LazyRoute component={NotFoundPage} />}
        />

      </Route>

      {/* ========================================
          UNAUTHORIZED
      ======================================== */}

      <Route
        path="unauthorized"
        element={<LazyRoute component={UnauthorizedPage} />}
      />

      {/* ========================================
          NOT FOUND
      ======================================== */}

      <Route
        path="*"
        element={<LazyRoute component={NotFoundPage} />}
      />

    </Routes>
  );
}
