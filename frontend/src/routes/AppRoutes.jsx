
import { Routes, Route } from "react-router-dom";

// Layouts
import PublicLayout from "../layouts/PublicLayout";
import AuthLayout from "../layouts/AuthLayout";
import AdminLayout from "../layouts/AdminLayout";
import StaffLayout from "../layouts/StaffLayout";
import KioskLayout from "../layouts/KioskLayout";

// Public pages
import HomePage from "../pages/public/HomePage";
import NotFoundPage from "../pages/public/NotFoundPage";
import UnauthorizedPage from "../pages/public/UnauthorizedPage";

// Authentication pages
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

// Customer pages
import ProfilePage from "../pages/customer/ProfilePage";

// Common components
import PlaceholderPage from "../components/common/PlaceholderPage";

// Route guards
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

export default function AppRoutes() {
  return (
    <Routes>

      {/* ========================================
          PUBLIC AND CUSTOMER ROUTES
      ======================================== */}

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
          path="cart"
          element={<PlaceholderPage title="Shopping Cart" />}
        />

        {/* Protected customer routes */}

        <Route
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]} />
          }
        >

          <Route
            path="profile"
            element={<ProfilePage />}
          />

          <Route
            path="orders"
            element={<PlaceholderPage title="My Orders" />}
          />

        </Route>

      </Route>

      {/* ========================================
          AUTHENTICATION ROUTES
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
          ADMIN ROUTES
      ======================================== */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]} />
        }
      >

        <Route path="admin" element={<AdminLayout />}>

          <Route
            index
            element={<PlaceholderPage title="Admin Dashboard" />}
          />

        </Route>

      </Route>

      {/* ========================================
          STAFF ROUTES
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

        <Route path="staff" element={<StaffLayout />}>

          {/* Cashier routes */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={["CASHIER", "ADMIN"]}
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

          {/* Barista routes */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={["BARISTA", "ADMIN"]}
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

          {/* Waiter routes */}

          <Route
            element={
              <ProtectedRoute
                allowedRoles={["WAITER", "ADMIN"]}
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

      {/* ========================================
          SMART TABLE KIOSK ROUTES
      ======================================== */}

      {/* Device authentication will be added later */}

      <Route path="kiosk" element={<KioskLayout />}>

        <Route
          path=":tableId"
          element={
            <PlaceholderPage title="Smart Table Ordering" />
          }
        />

      </Route>

      {/* ========================================
          ERROR ROUTES
      ======================================== */}

      <Route
        path="unauthorized"
        element={<UnauthorizedPage />}
      />

      <Route
        path="*"
        element={<NotFoundPage />}
      />

    </Routes>
  );
}
