import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import useAuthStore from "../store/authStore";

import {
  getAuthDestination,
} from "../utils/authNavigation";

export default function GuestRoute({ children }) {
  const location = useLocation();

  const user = useAuthStore(
    (state) => state.user
  );

  const accessToken = useAuthStore(
    (state) => state.accessToken
  );

  const expiresAt = useAuthStore(
    (state) => state.expiresAt
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  // Check whether the user has a valid session.

  const hasValidSession =
    isAuthenticated &&
    user &&
    accessToken &&
    expiresAt &&
    Date.now() < expiresAt;

  // Redirect authenticated users.

  if (hasValidSession) {
    const destination = getAuthDestination(
      user.role,
      location.state?.from
    );

    return (
      <Navigate
        to={destination}
        replace
      />
    );
  }

  // Allow guests to access authentication pages.

  return children ?? <Outlet />;
}