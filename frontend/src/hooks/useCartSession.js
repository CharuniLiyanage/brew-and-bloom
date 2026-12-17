import { useEffect } from "react";

import useAuthStore from "../store/authStore";
import useCartStore from "../store/cartStore";

export default function useCartSession() {
  const user = useAuthStore(
    (state) => state.user
  );

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const accessToken = useAuthStore(
    (state) => state.accessToken
  );

  const expiresAt = useAuthStore(
    (state) => state.expiresAt
  );

  const fetchCart = useCartStore(
    (state) => state.fetchCart
  );

  const resetCart = useCartStore(
    (state) => state.resetCart
  );

  const isCustomer = Boolean(
    isAuthenticated &&
    user?.id &&
    user.role === "CUSTOMER" &&
    accessToken &&
    expiresAt &&
    Date.now() < expiresAt
  );

  useEffect(() => {
    if (!isCustomer) {
      resetCart();
      return;
    }

    fetchCart();

  }, [
    isCustomer,
    user?.id,
    accessToken,
    fetchCart,
    resetCart,
  ]);

  return {
    user,
    isAuthenticated,
    isCustomer,
  };
}