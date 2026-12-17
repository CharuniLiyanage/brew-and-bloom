import { create } from "zustand";

import kioskBillService from "../services/kioskBillService";
import useDeviceStore from "./deviceStore";
import useTableSessionStore from "./tableSessionStore";
import useKioskCartStore from "./kioskCartStore";
import useKioskOrderStore from "./kioskOrderStore";

let requestVersion = 0;

const initialState = {
  bill: null,
  isLoading: false,
  isRequesting: false,
  error: "",
};

function getContext() {
  const deviceState = useDeviceStore.getState();
  const sessionState = useTableSessionStore.getState();

  const { credential, device } = deviceState;
  const { session } = sessionState;

  if (
    !credential ||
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
    credential,
    sessionId: session.id,
    status: session.status,
  };
}

function sameContext(context) {
  const current = getContext();

  return (
    current?.credential === context.credential &&
    current?.sessionId === context.sessionId
  );
}

function validateBill(bill, sessionId) {
  if (
    !bill?.id ||
    bill.tableSessionId !== sessionId ||
    bill.status !== "UNPAID" ||
    bill.sessionStatus !== "BILL_REQUESTED"
  ) {
    throw new Error("Invalid bill response.");
  }

  return bill;
}

const useKioskBillStore = create((set, get) => ({
  ...initialState,

  async requestBill() {
    const context = getContext();

    if (
      !context ||
      context.status !== "ACTIVE" ||
      get().isRequesting ||
      get().isLoading
    ) {
      return { success: false };
    }

    const cartState = useKioskCartStore.getState();
    const orderState = useKioskOrderStore.getState();

    const orders = orderState.orders.filter(
      (order) => order.status !== "CANCELLED"
    );

    if (
      !cartState.hasLoaded ||
      cartState.needsRefresh ||
      cartState.isLoading ||
      cartState.isMutating ||
      cartState.cart.items.length > 0 ||
      !orderState.hasLoaded ||
      orderState.isPlacing ||
      orderState.pendingRequest ||
      orders.length === 0 ||
      !orders.every((order) => order.status === "SERVED")
    ) {
      set({
        error:
          "All orders must be served and your cart must be empty before requesting the bill.",
      });

      return { success: false };
    }

    const version = ++requestVersion;

    set({
      isRequesting: true,
      error: "",
    });

    try {
      const response = await kioskBillService.requestBill(
        context.credential,
        context.sessionId
      );

      if (
        version !== requestVersion ||
        !sameContext(context)
      ) {
        return { success: false };
      }

      const bill = validateBill(
        response,
        context.sessionId
      );

      set({ bill });

      await useTableSessionStore.getState().initialize();

      return {
        success:
          useTableSessionStore.getState().session?.id ===
            context.sessionId &&
          useTableSessionStore.getState().session?.status ===
            "BILL_REQUESTED",
        bill,
      };
    } catch (error) {
      if (
        version !== requestVersion ||
        !sameContext(context)
      ) {
        return { success: false };
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return { success: false };
      }

      set({
        error:
          error.response?.data?.message ||
          "Unable to confirm your bill request.",
      });

      // Reconcile the session if the server may have
      // accepted the request before the connection failed.
      if (
        !error.response ||
        error.response.status >= 500 ||
        error.response.status === 409
      ) {
        await useTableSessionStore.getState().initialize();
      }

      return { success: false };
    } finally {
      if (version === requestVersion) {
        set({ isRequesting: false });
      }
    }
  },

  async fetchBill() {
    const context = getContext();

    if (
      !context ||
      context.status !== "BILL_REQUESTED" ||
      get().isLoading ||
      get().isRequesting
    ) {
      return;
    }

    const version = ++requestVersion;

    set({
      isLoading: true,
      error: "",
    });

    try {
      const response =
        await kioskBillService.getCurrentBill(
          context.credential,
          context.sessionId
        );

      if (
        version !== requestVersion ||
        !sameContext(context)
      ) {
        return;
      }

      set({
        bill: validateBill(
          response,
          context.sessionId
        ),
      });
    } catch (error) {
      if (
        version !== requestVersion ||
        !sameContext(context)
      ) {
        return;
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return;
      }

      set({
        error:
          error.response?.data?.message ||
          "Unable to load your bill.",
      });
    } finally {
      if (version === requestVersion) {
        set({ isLoading: false });
      }
    }
  },

  clearError() {
    set({ error: "" });
  },

  resetBill() {
    requestVersion++;
    set({ ...initialState });
  },
}));

useDeviceStore.subscribe((current, previous) => {
  if (current.credential !== previous.credential) {
    useKioskBillStore.getState().resetBill();
  }
});

useTableSessionStore.subscribe((current, previous) => {
  if (
    current.session?.id !== previous.session?.id ||
    current.session?.open !== previous.session?.open
  ) {
    useKioskBillStore.getState().resetBill();
  }
});

export default useKioskBillStore;