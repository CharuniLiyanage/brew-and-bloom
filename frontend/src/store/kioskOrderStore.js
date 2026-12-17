import { create } from "zustand";

import kioskOrderService from "../services/kioskOrderService";
import useDeviceStore from "./deviceStore";
import useTableSessionStore from "./tableSessionStore";
import useKioskCartStore from "./kioskCartStore";

function initialState() {
  return {
    orders: [],
    lastOrder: null,
    isLoading: false,
    isPlacing: false,
    hasLoaded: false,
    pendingRequest: null,
    error: "",
  };
}

function getContext() {
  const deviceState = useDeviceStore.getState();
  const sessionState = useTableSessionStore.getState();

  const device = deviceState.device;
  const session = sessionState.session;

  if (
    !deviceState.credential ||
    !deviceState.initialized ||
    deviceState.connectionError ||
    !device?.tableActive ||
    device.operationalStatus !== "OPERATIONAL" ||
    !sessionState.initialized ||
    sessionState.needsRefresh ||
    sessionState.isLoading ||
    sessionState.isStarting ||
    sessionState.isCancelling ||
    !session?.open ||
    !["ACTIVE", "BILL_REQUESTED"].includes(session.status) ||
    session.deviceId !== device.id ||
    session.tableId !== device.tableId
  ) {
    return null;
  }

  return {
    credential: deviceState.credential,
    sessionId: session.id,
    status: session.status,
  };
}

function sameContext(context) {
  const current = getContext();

  return Boolean(
    current &&
      current.credential === context.credential &&
      current.sessionId === context.sessionId
  );
}

function getMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

function storageKey(sessionId) {
  return `brew-bloom-pending-order:${sessionId}`;
}

function readPending(sessionId) {
  try {
    return JSON.parse(
      sessionStorage.getItem(storageKey(sessionId))
    );
  } catch {
    return null;
  }
}

function savePending(sessionId, payload) {
  try {
    sessionStorage.setItem(
      storageKey(sessionId),
      JSON.stringify(payload)
    );
  } catch {
    // In-memory retry remains available.
  }
}

function clearPending(sessionId) {
  if (!sessionId) return;

  try {
    sessionStorage.removeItem(storageKey(sessionId));
  } catch {
    // Storage may be unavailable.
  }
}

let version = 0;
let controller = null;

const useKioskOrderStore = create((set, get) => ({
  ...initialState(),

  resetOrders() {
    version++;
    controller?.abort();
    controller = null;

    set(initialState());
  },

  async fetchOrders() {
    const context = getContext();

    if (
      !context ||
      get().isLoading ||
      get().isPlacing
    ) {
      return;
    }

    const currentVersion = version;
    const requestController = new AbortController();

    controller = requestController;

    set({ isLoading: true });

    try {
      const orders = await kioskOrderService.getOrders(
        context.credential,
        context.sessionId,
        { signal: requestController.signal }
      );

      if (
        currentVersion !== version ||
        !sameContext(context)
      ) {
        return;
      }

      if (
        !Array.isArray(orders) ||
        orders.some(
          (order) =>
            order.tableSessionId !== context.sessionId
        )
      ) {
        throw new Error("Invalid order response.");
      }

      const pending =
        get().pendingRequest ||
        readPending(context.sessionId);

      const recovered = pending
        ? orders.find(
            (order) =>
              order.requestId === pending.requestId
          )
        : null;

      if (recovered) {
        clearPending(context.sessionId);
      }

      set({
        orders,
        hasLoaded: true,
        error: "",
        pendingRequest: recovered ? null : pending,
        ...(recovered ? { lastOrder: recovered } : {}),
      });

      if (recovered) {
        useKioskCartStore.getState().resetCart();

        if (context.status === "ACTIVE") {
          await useKioskCartStore
            .getState()
            .refreshCart();
        }
      }
    } catch (error) {
      if (
        currentVersion !== version ||
        !sameContext(context) ||
        requestController.signal.aborted
      ) {
        return;
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return;
      }

      set({
        error: getMessage(
          error,
          "Unable to load your orders. Please try again."
        ),
      });
    } finally {
      if (currentVersion === version) {
        controller = null;
        set({ isLoading: false });
      }
    }
  },

  async placeOrder(selectedCartItemIds) {
    const context = getContext();
    const cartState = useKioskCartStore.getState();
    const cart = cartState.cart;

    if (
      !context ||
      context.status !== "ACTIVE" ||
      get().isPlacing ||
      cartState.isMutating
    ) {
      return { success: false };
    }

    let payload =
      get().pendingRequest ||
      readPending(context.sessionId);

    if (!payload) {
      if (
        !cartState.hasLoaded ||
        cartState.isLoading ||
        cartState.needsRefresh ||
        !Array.isArray(selectedCartItemIds) ||
        selectedCartItemIds.length === 0 ||
        !cart.cartId ||
        !cart.updatedAt ||
        !cart.items.length
      ) {
        const message =
          "Refresh your cart and check your items first.";

        set({ error: message });

        return { success: false, message };
      }

      const selectedIds = [...new Set(selectedCartItemIds)];

      const selectedItems = cart.items.filter(
        (item) => selectedIds.includes(item.id)
      );

      if (
        selectedItems.length !== selectedIds.length ||
        selectedItems.some(
          (item) => item.valid !== true ||
            !Number.isFinite(Number(item.totalPrice))
        )
      ) {
        const message = "Some selected items are unavailable. Refresh your cart.";
        set({ error: message });
        return { success: false, message };
      }

      const expectedTotal = selectedItems.reduce(
        (sum, item) =>
          sum + Math.round(Number(item.totalPrice) * 100),
        0
      ) / 100;

      payload = {
        requestId: crypto.randomUUID(),
        cartId: cart.cartId,
        cartUpdatedAt: cart.updatedAt,
        selectedCartItemIds: selectedIds,
        expectedTotal,
      };
    }

    // Invalidate any previous order-list request.
    version++;
    controller?.abort();
    controller = null;

    const currentVersion = version;

    savePending(context.sessionId, payload);

    set({
      isPlacing: true,
      isLoading: false,
      pendingRequest: payload,
      error: "",
      lastOrder: null,
    });

    try {
      const order = await kioskOrderService.placeOrder(
        context.credential,
        context.sessionId,
        payload
      );

      if (
        currentVersion !== version ||
        !sameContext(context)
      ) {
        return { success: false };
      }

      if (
        !order?.id ||
        order.tableSessionId !== context.sessionId ||
        order.requestId !== payload.requestId
      ) {
        throw new Error("Invalid order response.");
      }

      clearPending(context.sessionId);

      set((state) => ({
        lastOrder: order,
        pendingRequest: null,
        orders: [
          order,
          ...state.orders.filter(
            (existing) => existing.id !== order.id
          ),
        ],
        error: "",
      }));

      // Reload the cart to retrieve the remaining unselected items.
      useKioskCartStore.getState().resetCart();

      await useKioskCartStore
        .getState()
        .refreshCart();

      return {
        success: true,
        order,
      };
    } catch (error) {
      if (
        currentVersion !== version ||
        !sameContext(context)
      ) {
        return { success: false };
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return { success: false };
      }

      const uncertain =
        !error.response ||
        error.response.status >= 500 ||
        error.response.status === 409;

      if (!uncertain) {
        clearPending(context.sessionId);
      }

      const message = uncertain
        ? "Your order could not be confirmed. Retry the same order before placing another."
        : getMessage(error, "Unable to place your order.");

      set({
        error: message,
        pendingRequest: uncertain ? payload : null,
      });

      return {
        success: false,
        message,
        uncertain,
      };
    } finally {
      if (currentVersion === version) {
        set({ isPlacing: false });
      }
    }
  },

  clearError() {
    set({ error: "" });
  },

  dismissSuccess() {
    set({ lastOrder: null });
  },
}));

useDeviceStore.subscribe((current, previous) => {
  if (
    current.credential !== previous.credential ||
    current.device?.id !== previous.device?.id
  ) {
    useKioskOrderStore.getState().resetOrders();
  }
});

useTableSessionStore.subscribe((current, previous) => {
  if (
    current.session?.id !== previous.session?.id ||
    current.session?.open !== previous.session?.open
  ) {
    clearPending(previous.session?.id);

    useKioskOrderStore.getState().resetOrders();

    if (current.session?.open) {
      useKioskOrderStore.setState({
        pendingRequest: readPending(current.session.id),
      });
    }
  }
});

export default useKioskOrderStore;