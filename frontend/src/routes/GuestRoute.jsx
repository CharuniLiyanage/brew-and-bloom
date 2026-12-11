
import { Navigate, Outlet } from "react-router-dom";

import useAuthStore from "../store/authStore";

const ROLE_ROUTES = {
  CUSTOMER: "/",
  ADMIN: "/admin",
  CASHIER: "/staff/cashier",
  BARISTA: "/staff/barista",
  WAITER: "/staff/waiter",
};

export default function GuestRoute({ children }) {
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

  // Check whether the user has a valid session

  const hasValidSession =
    isAuthenticated &&
    user &&
    accessToken &&
    expiresAt &&
    Date.now() < expiresAt;

  // Redirect authenticated users

  if (hasValidSession) {
    const redirectPath = Object.hasOwn(
      ROLE_ROUTES,
      user.role
    )
      ? ROLE_ROUTES[user.role]
      : "/unauthorized";

    return (
      <Navigate
        to={redirectPath}
        replace
      />
    );
  }

  // Allow guests to access authentication pages

  return children ?? <Outlet />;
}
