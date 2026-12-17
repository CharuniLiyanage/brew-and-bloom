import { create } from "zustand";

import kioskCartService from "../services/kioskCartService";
import useDeviceStore from "./deviceStore";
import useTableSessionStore from "./tableSessionStore";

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

function getActiveSession() {
  const deviceState = useDeviceStore.getState();
  const sessionState = useTableSessionStore.getState();

  const device = deviceState.device;
  const session = sessionState.session;

  if (
    !deviceState.credential ||
    !deviceState.initialized ||
    deviceState.connectionError ||
    !device ||
    !device.tableActive ||
    device.operationalStatus !== "OPERATIONAL" ||
    !sessionState.initialized ||
    sessionState.needsRefresh ||
    sessionState.isLoading ||
    sessionState.isStarting ||
    sessionState.isCancelling ||
    !session?.id ||
    !session.open ||
    session.status !== "ACTIVE" ||
    session.deviceId !== device.id ||
    session.tableId !== device.tableId
  ) {
    return null;
  }

  return {
    credential: deviceState.credential,
    sessionId: session.id,
  };
}

function isSameSession(context) {
  const current = getActiveSession();

  return Boolean(
    current &&
      context &&
      current.credential === context.credential &&
      current.sessionId === context.sessionId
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

  return error.response?.data?.message || fallback;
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

let requestVersion = 0;
let activeController = null;
let pendingFetch = null;

const useKioskCartStore = create((set, get) => {
  function cancelActiveRequest() {
    requestVersion++;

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

  function handleUnauthorized(error) {
    if (error.response?.status === 401) {
      useDeviceStore.getState().clearDevice();
      return true;
    }

    return false;
  }

  async function executeMutation({
    type,
    itemId = null,
    request,
    successMessage,
    fallbackError,
  }) {
    const context = getActiveSession();

    if (!context) {
      const message =
        "An active table session is required.";

      set({ error: message });

      return {
        success: false,
        message,
      };
    }

    if (get().isMutating) {
      return {
        success: false,
        message: "Another cart operation is in progress.",
      };
    }

    try {
      const pendingOrder = sessionStorage.getItem(
        `brew-bloom-pending-order:${context.sessionId}`
      );

      if (pendingOrder) {
        const message =
          "Please confirm your pending order from My Table Orders first.";

        set({ error: message });

        return { success: false, message };
      }
    } catch {
      const message =
        "Order safety storage is unavailable. Please reload this page.";

      set({ error: message });

      return { success: false, message };
    }

    if (get().needsRefresh) {
      return {
        success: false,
        message: "Refresh your cart before making changes.",
      };
    }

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
        isSameSession(context)
      );
    }

    try {
      const response = await request(context, {
        signal: controller.signal,
      });

      if (!isCurrentRequest()) {
        if (version === requestVersion) {
          set({ needsRefresh: true });
        }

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
        if (version === requestVersion) {
          set({ needsRefresh: true });
        }

        return {
          success: false,
          cancelled: true,
        };
      }

      if (handleUnauthorized(error)) {
        return { success: false };
      }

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
      const context = getActiveSession();

      if (!context) {
        return Promise.resolve({
          success: false,
          message: "An active table session is required.",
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
            isSameSession(context)
          );
        }

        try {
          const response = await kioskCartService.getCart(
            context.credential,
            context.sessionId,
            {
              signal: controller.signal,
            }
          );

          if (!isCurrentRequest()) {
            if (version === requestVersion) {
              set({ needsRefresh: true });
            }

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
            if (version === requestVersion) {
              set({ needsRefresh: true });
            }

            return {
              success: false,
              cancelled: true,
            };
          }

          if (handleUnauthorized(error)) {
            return { success: false };
          }

          const message = getErrorMessage(
            error,
            "Unable to load your table cart."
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

        request: (context, config) =>
          kioskCartService.addItem(
            context.credential,
            context.sessionId,
            payload,
            config
          ),

        successMessage:
          "Your item was added to the table cart.",

        fallbackError:
          "Unable to add this item to your cart.",
      }),

    updateItem: (itemId, payload) =>
      executeMutation({
        type: "UPDATE",

        itemId,

        request: (context, config) =>
          kioskCartService.updateItem(
            context.credential,
            context.sessionId,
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

        request: (context, config) =>
          kioskCartService.updateQuantity(
            context.credential,
            context.sessionId,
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

        request: (context, config) =>
          kioskCartService.removeItem(
            context.credential,
            context.sessionId,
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

        request: (context, config) =>
          kioskCartService.clearCart(
            context.credential,
            context.sessionId,
            config
          ),

        successMessage:
          "Your table cart was cleared.",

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

// Reset cart when the table device changes.

useDeviceStore.subscribe((current, previous) => {
  if (
    current.credential !== previous.credential ||
    current.device?.id !== previous.device?.id ||
    current.device?.tableId !== previous.device?.tableId
  ) {
    useKioskCartStore.getState().resetCart();
  }
});

// Reset cart when the table session changes or ends.

useTableSessionStore.subscribe((current, previous) => {
  if (
    current.session?.id !== previous.session?.id ||
    current.session?.status !== previous.session?.status ||
    current.session?.open !== previous.session?.open
  ) {
    useKioskCartStore.getState().resetCart();
  }
});

export { useKioskCartStore };
export default useKioskCartStore;