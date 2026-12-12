import { create } from "zustand";

import cartService from "../services/cartService";
import useAuthStore from "./authStore";

function createEmptyCart() {
  return {
    cartId: null,
    items: [],
    itemCount: 0,
    totalQuantity: 0,
    invalidItemCount: 0,
    subtotal: 0,
    currency: "LKR",
    checkoutAllowed: false,
    createdAt: null,
    updatedAt: null,
  };
}

function getInitialState() {
  return {
    cart: createEmptyCart(),

    isLoading: false,
    isMutating: false,
    isAddingItem: false,

    activeItemId: null,
    mutationType: null,

    hasLoaded: false,
    needsRefresh: false,

    error: "",
    successMessage: "",
  };
}

function getCustomerSession() {
  const auth = useAuthStore.getState();

  if (
    !auth.isAuthenticated ||
    !auth.user?.id ||
    auth.user.role !== "CUSTOMER" ||
    !auth.accessToken ||
    !auth.expiresAt ||
    Date.now() >= auth.expiresAt
  ) {
    return null;
  }

  return {
    userId: auth.user.id,
    accessToken: auth.accessToken,
  };
}

function isSameSession(session) {
  const current = getCustomerSession();

  return Boolean(
    current &&
    session &&
    current.userId === session.userId &&
    current.accessToken === session.accessToken
  );
}

function getErrorMessage(error, fallback) {
  const validationErrors =
    error.response?.data?.validationErrors;

  if (
    validationErrors &&
    typeof validationErrors === "object"
  ) {
    const messages = Object.values(
      validationErrors
    ).flat();

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  return (
    error.response?.data?.message ||
    fallback
  );
}

function normalizeCart(data) {
  if (
    !data ||
    !Array.isArray(data.items) ||
    !Number.isInteger(data.itemCount) ||
    data.itemCount < 0 ||
    !Number.isInteger(data.totalQuantity) ||
    data.totalQuantity < 0 ||
    !Number.isInteger(data.invalidItemCount) ||
    data.invalidItemCount < 0 ||
    data.subtotal == null ||
    !Number.isFinite(Number(data.subtotal)) ||
    Number(data.subtotal) < 0 ||
    data.currency !== "LKR" ||
    typeof data.checkoutAllowed !== "boolean"
  ) {
    throw new Error("Invalid cart response.");
  }

  return {
    cartId: data.cartId || null,
    items: data.items,
    itemCount: data.itemCount,
    totalQuantity: data.totalQuantity,
    invalidItemCount: data.invalidItemCount,
    subtotal: Number(data.subtotal),
    currency: data.currency,
    checkoutAllowed: data.checkoutAllowed,
    createdAt: data.createdAt || null,
    updatedAt: data.updatedAt || null,
  };
}

// Used to invalidate requests after session changes.
let requestVersion = 0;

let activeController = null;

let pendingFetch = null;

const useCartStore = create((set, get) => {
  function cancelActiveRequest() {
    requestVersion += 1;

    if (activeController) {
      activeController.abort();
      activeController = null;
    }

    pendingFetch = null;
  }

  function resetCart() {
    cancelActiveRequest();

    set(getInitialState());
  }

  async function executeMutation({
    type,
    itemId = null,
    request,
    successMessage,
    fallbackError,
  }) {
    const session = getCustomerSession();

    if (!session) {
      const message =
        "Please sign in with a customer account.";

      set({ error: message });

      return {
        success: false,
        message,
      };
    }

    if (get().isMutating) {
      return {
        success: false,
        message:
          "Another cart operation is in progress.",
      };
    }

    if (get().needsRefresh) {
      return {
        success: false,
        message:
          "Refresh your cart before making another change.",
      };
    }

    // Cancel older cart reads before a mutation.
    cancelActiveRequest();

    const version = requestVersion;

    const controller = new AbortController();

    activeController = controller;

    set({
      isLoading: false,
      isMutating: true,
      isAddingItem: type === "ADD",
      activeItemId: itemId,
      mutationType: type,
      error: "",
      successMessage: "",
    });

    function isCurrentRequest() {
      return (
        version === requestVersion &&
        !controller.signal.aborted &&
        isSameSession(session)
      );
    }

    try {
      const response = await request({
        signal: controller.signal,
      });

      if (!isCurrentRequest()) {
        return {
          success: false,
          cancelled: true,
        };
      }

      const cart = normalizeCart(response);

      set({
        cart,
        hasLoaded: true,
        needsRefresh: false,
        error: "",
        successMessage,
      });

      return {
        success: true,
        cart,
        message: successMessage,
      };

    } catch (error) {
      if (!isCurrentRequest()) {
        return {
          success: false,
          cancelled: true,
        };
      }

      // A timeout or server failure does not prove
      // that the database mutation failed.
      const uncertainResult =
        !error.response ||
        error.response.status >= 500;

      const message = uncertainResult
        ? "The cart update could not be confirmed. Refresh your cart before trying again."
        : getErrorMessage(error, fallbackError);

      set({
        error: message,
        successMessage: "",
        needsRefresh: uncertainResult,
      });

      return {
        success: false,
        message,
        needsRefresh: uncertainResult,
      };

    } finally {
      if (version === requestVersion) {
        activeController = null;

        set({
          isMutating: false,
          isAddingItem: false,
          activeItemId: null,
          mutationType: null,
        });
      }
    }
  }

  return {
    ...getInitialState(),

    fetchCart: ({ force = false } = {}) => {
      const session = getCustomerSession();

      if (!session) {
        resetCart();

        return Promise.resolve({
          success: false,
          message: "Customer session required.",
        });
      }

      if (get().isMutating) {
        return Promise.resolve({
          success: false,
          message: "Cart update in progress.",
        });
      }

      if (pendingFetch) {
        return pendingFetch;
      }

      if (
        get().hasLoaded &&
        !get().needsRefresh &&
        !force
      ) {
        return Promise.resolve({
          success: true,
          cart: get().cart,
        });
      }

      cancelActiveRequest();

      const version = requestVersion;

      const controller = new AbortController();

      activeController = controller;

      set({
        isLoading: true,
        error: "",
        successMessage: "",
      });

      pendingFetch = (async () => {
        function isCurrentRequest() {
          return (
            version === requestVersion &&
            !controller.signal.aborted &&
            isSameSession(session)
          );
        }

        try {
          const response = await cartService.getCart({
            signal: controller.signal,
          });

          if (!isCurrentRequest()) {
            return {
              success: false,
              cancelled: true,
            };
          }

          const cart = normalizeCart(response);

          set({
            cart,
            hasLoaded: true,
            needsRefresh: false,
            error: "",
          });

          return {
            success: true,
            cart,
          };

        } catch (error) {
          if (!isCurrentRequest()) {
            return {
              success: false,
              cancelled: true,
            };
          }

          const message = getErrorMessage(
            error,
            "Unable to load your shopping cart."
          );

          set({
            error: message,
            needsRefresh: true,
          });

          return {
            success: false,
            message,
          };

        } finally {
          if (version === requestVersion) {
            pendingFetch = null;
            activeController = null;

            set({
              isLoading: false,
            });
          }
        }
      })();

      return pendingFetch;
    },

    addItem: (payload) =>
      executeMutation({
        type: "ADD",

        request: (config) =>
          cartService.addItem(payload, config),

        successMessage:
          "Your item was added to the cart.",

        fallbackError:
          "Unable to add this item to your cart.",
      }),

    updateItem: (itemId, payload) =>
      executeMutation({
        type: "UPDATE",

        itemId,

        request: (config) =>
          cartService.updateItem(
            itemId,
            payload,
            config
          ),

        successMessage:
          "Your cart item was updated.",

        fallbackError:
          "Unable to update this cart item.",
      }),

    updateQuantity: (itemId, quantity) =>
      executeMutation({
        type: "QUANTITY",

        itemId,

        request: (config) =>
          cartService.updateQuantity(
            itemId,
            quantity,
            config
          ),

        successMessage:
          "Quantity updated successfully.",

        fallbackError:
          "Unable to update the quantity.",
      }),

    removeItem: (itemId) =>
      executeMutation({
        type: "REMOVE",

        itemId,

        request: (config) =>
          cartService.removeItem(
            itemId,
            config
          ),

        successMessage:
          "Item removed from your cart.",

        fallbackError:
          "Unable to remove this item.",
      }),

    clearCart: () =>
      executeMutation({
        type: "CLEAR",

        request: (config) =>
          cartService.clearCart(config),

        successMessage:
          "Your shopping cart was cleared.",

        fallbackError:
          "Unable to clear your cart.",
      }),

    refreshCart: () =>
      get().fetchCart({ force: true }),

    clearMessages: () =>
      set({
        error: "",
        successMessage: "",
      }),

    resetCart,
  };
});

// Reset local cart state whenever the authenticated
// customer changes or signs out.
function getSessionKey(auth) {
  if (
    !auth.isAuthenticated ||
    auth.user?.role !== "CUSTOMER" ||
    !auth.user?.id ||
    !auth.accessToken
  ) {
    return null;
  }

  return `${auth.user.id}:${auth.accessToken}`;
}

useAuthStore.subscribe((current, previous) => {
  if (
    getSessionKey(current) !==
    getSessionKey(previous)
  ) {
    useCartStore.getState().resetCart();
  }
});

export { useCartStore };
export default useCartStore;