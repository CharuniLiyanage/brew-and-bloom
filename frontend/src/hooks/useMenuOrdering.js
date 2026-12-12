import { useRef, useState } from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import useAuthStore from "../store/authStore";
import useCartStore from "../store/cartStore";
import useCartSession from "./useCartSession";

export default function useMenuOrdering() {
  const navigate = useNavigate();
  const location = useLocation();

  const { isCustomer, isAuthenticated, user } =
    useCartSession();

  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const isMutating = useCartStore((state) => state.isMutating);
  const needsRefresh = useCartStore((state) => state.needsRefresh);
  const error = useCartStore((state) => state.error);
  const successMessage = useCartStore(
    (state) => state.successMessage
  );

  const addItem = useCartStore((state) => state.addItem);
  const refreshCart = useCartStore((state) => state.refreshCart);
  const clearMessages = useCartStore(
    (state) => state.clearMessages
  );

  const [activeProductId, setActiveProductId] =
    useState(null);

  const submissionLock = useRef(false);

  const isStaffAccount =
    isAuthenticated &&
    Boolean(user) &&
    user.role !== "CUSTOMER";

  const busy =
    isLoading ||
    isMutating ||
    activeProductId !== null;

  function openBuilder(product) {
    if (
      !product?.slug ||
      product.available !== true ||
      product.active === false ||
      isStaffAccount ||
      submissionLock.current
    ) {
      return;
    }

    clearMessages();

    const params = new URLSearchParams({
      product: product.slug,
    });

    navigate(`/customize?${params.toString()}`);
  }

  async function addProduct(
    product,
    {
      productSizeId = null,
      quantity = 1,
      specialInstructions = "",
    } = {}
  ) {
    if (
      !product?.id ||
      product.available !== true ||
      product.active === false ||
      submissionLock.current
    ) {
      return { success: false };
    }

    const auth = useAuthStore.getState();

    const validSession = Boolean(
      auth.isAuthenticated &&
      auth.accessToken &&
      auth.expiresAt &&
      Date.now() < auth.expiresAt
    );

    if (!validSession) {
      if (auth.isAuthenticated) {
        auth.logout();
      }

      navigate("/login", {
        state: { from: location },
      });

      return {
        success: false,
        redirected: true,
      };
    }

    if (auth.user?.role !== "CUSTOMER") {
      return {
        success: false,
        message: "Customer accounts only.",
      };
    }

    const currentCart = useCartStore.getState();

    if (
      currentCart.isLoading ||
      currentCart.isMutating ||
      currentCart.needsRefresh
    ) {
      return {
        success: false,
        message: "Please wait or refresh your cart.",
      };
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      return {
        success: false,
        message: "Quantity must be between 1 and 20.",
      };
    }

    if (product.hasSizes && !productSizeId) {
      return {
        success: false,
        message: "Please select a size.",
      };
    }

    if (product.customizable) {
      return {
        success: false,
        message: "Please configure this product first.",
      };
    }

    if (specialInstructions.length > 500) {
      return {
        success: false,
        message: "Instructions cannot exceed 500 characters.",
      };
    }

    submissionLock.current = true;
    setActiveProductId(product.id);
    clearMessages();

    try {
      return await addItem({
        productId: product.id,
        productSizeId,
        customizationOptionIds: [],
        quantity,
        specialInstructions:
          specialInstructions.trim() || null,
      });
    } finally {
      submissionLock.current = false;
      setActiveProductId(null);
    }
  }

  return {
    cart,
    isCustomer,
    isAuthenticated,
    isStaffAccount,

    busy,
    isLoading,
    isMutating,
    activeProductId,
    needsRefresh,

    error,
    successMessage,

    openBuilder,
    addProduct,
    refreshCart,
    clearMessages,

    viewCart: () => navigate("/cart"),
  };
}