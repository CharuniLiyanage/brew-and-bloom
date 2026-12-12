export const ROLE_ROUTES = Object.freeze({
  CUSTOMER: "/",
  ADMIN: "/admin",
  CASHIER: "/staff/cashier",
  BARISTA: "/staff/barista",
  WAITER: "/staff/waiter",
});

const CUSTOMER_RETURN_PATHS = new Set([
  "/",
  "/menu",
  "/customize",
  "/cart",
  "/profile",
  "/orders",
  "/reservations",
  "/about",
  "/contact",
]);

export function getSafeReturnLocation(from) {
  if (!from || typeof from !== "object") {
    return null;
  }

  const {
    pathname,
    search = "",
    hash = "",
  } = from;

  if (
    typeof pathname !== "string" ||
    !CUSTOMER_RETURN_PATHS.has(pathname)
  ) {
    return null;
  }

  if (
    typeof search !== "string" ||
    typeof hash !== "string"
  ) {
    return null;
  }

  if (
    (search && !search.startsWith("?")) ||
    (hash && !hash.startsWith("#"))
  ) {
    return null;
  }

  if (
    /[\u0000-\u001f\u007f\\]/.test(search) ||
    /[\u0000-\u001f\u007f\\]/.test(hash) ||
    search.includes("#") ||
    search.length > 2048 ||
    hash.length > 512
  ) {
    return null;
  }

  return {
    pathname,
    search,
    hash,
  };
}

export function getAuthDestination(role, from) {
  if (!Object.hasOwn(ROLE_ROUTES, role)) {
    return "/unauthorized";
  }

  if (role !== "CUSTOMER") {
    return ROLE_ROUTES[role];
  }

  return (
    getSafeReturnLocation(from) ||
    ROLE_ROUTES.CUSTOMER
  );
}

export function getAuthNavigationState(from) {
  const safeFrom = getSafeReturnLocation(from);

  return safeFrom
    ? { from: safeFrom }
    : {};
}