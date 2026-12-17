
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import useAuthStore from "../store/authStore";

export default function ProtectedRoute({
  allowedRoles = [],
  children,
}) {
  const location = useLocation();

  const user = useAuthStore((state) => state.user);

  const accessToken = useAuthStore(
    (state) => state.accessToken
  );

  const expiresAt = useAuthStore(
    (state) => state.expiresAt
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  // Check authentication and token expiration

  const hasValidSession =
    isAuthenticated &&
    user &&
    accessToken &&
    expiresAt &&
    Date.now() < expiresAt;

  // Redirect unauthenticated users to login

  if (!hasValidSession) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Check role-based access permissions

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to="/unauthorized"
        replace
      />
    );
  }

  // Allow authorized users to access the page

  return children ?? <Outlet />;
}
