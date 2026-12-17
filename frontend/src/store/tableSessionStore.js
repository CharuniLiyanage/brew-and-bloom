import { create } from "zustand";

import kioskSessionService from "../services/kioskSessionService";
import useDeviceStore from "./deviceStore";

let requestVersion = 0;

function getCredential() {
  return useDeviceStore.getState().credential;
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

export const useTableSessionStore = create((set, get) => ({
  session: null,

  initialized: false,

  isLoading: false,

  isStarting: false,

  isCancelling: false,

  needsRefresh: false,

  error: "",

  async initialize() {
    const credential = getCredential();

    if (!credential) {
      get().resetSession();
      return;
    }

    if (get().isStarting || get().isCancelling) {
      return;
    }

    const version = ++requestVersion;

    set({
      isLoading: true,
      error: "",
    });

    try {
      const session =
        await kioskSessionService.getCurrentSession(
          credential
        );

      if (
        version !== requestVersion ||
        credential !== getCredential()
      ) {
        return;
      }

      set({
        session,
        initialized: true,
        needsRefresh: false,
        error: "",
      });
    } catch (error) {
      if (version !== requestVersion) return;

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return;
      }

      set({
        initialized: true,
        needsRefresh: true,
        error: getErrorMessage(
          error,
          "Unable to verify the current table session."
        ),
      });
    } finally {
      if (version === requestVersion) {
        set({ isLoading: false });
      }
    }
  },

  // Detect sessions created externally by reservation check-in.

  async refreshIdleSession() {
    const state = get();

    const credential = getCredential();

    const device = useDeviceStore.getState().device;

    if (
      !credential ||
      !device?.id ||
      !device.tableActive ||
      device.operationalStatus !== "OPERATIONAL" ||
      !state.initialized ||
      state.isLoading ||
      state.isStarting ||
      state.isCancelling ||
      state.needsRefresh ||
      state.session?.open
    ) {
      return;
    }

    const version = requestVersion;

    try {
      const session =
        await kioskSessionService.getCurrentSession(
          credential
        );

      const current = get();

      const currentDevice =
        useDeviceStore.getState().device;

      // Ignore stale polling responses.

      if (
        version !== requestVersion ||
        credential !== getCredential() ||
        currentDevice?.id !== device.id ||
        current.isLoading ||
        current.isStarting ||
        current.isCancelling ||
        current.needsRefresh ||
        current.session?.open
      ) {
        return;
      }

      // No session has been created yet.

      if (!session?.open) {
        return;
      }

      // Verify that the session belongs to this table.

      if (
        session.deviceId !== currentDevice.id ||
        session.tableId !== currentDevice.tableId ||
        !currentDevice.tableActive ||
        currentDevice.operationalStatus !== "OPERATIONAL" ||
        !["ACTIVE", "BILL_REQUESTED"].includes(session.status)
      ) {
        return;
      }

      set({
        session,
        initialized: true,
        needsRefresh: false,
        error: "",
      });

    } catch (error) {
      if (
        version !== requestVersion ||
        credential !== getCredential()
      ) {
        return;
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
      }

      // Temporary connection failures are retried
      // during the next polling cycle.
    }
  },

  async startSession(guestCount) {
    const state = get();

    const credential = getCredential();

    if (
      !credential ||
      !state.initialized ||
      state.isLoading ||
      state.isStarting ||
      state.isCancelling ||
      state.needsRefresh
    ) {
      return { success: false };
    }

    if (state.session?.open) {
      return {
        success: true,
        session: state.session,
      };
    }

    const version = ++requestVersion;

    set({
      isStarting: true,
      error: "",
    });

    try {
      const session =
        await kioskSessionService.startSession(
          credential,
          guestCount
        );

      if (
        version !== requestVersion ||
        credential !== getCredential()
      ) {
        return { success: false };
      }

      set({
        session,
        initialized: true,
        needsRefresh: false,
      });

      return {
        success: true,
        session,
      };
    } catch (error) {
      if (version !== requestVersion) {
        return { success: false };
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return { success: false };
      }

      const uncertain =
        !error.response ||
        error.response.status >= 500;

      set({
        needsRefresh: uncertain,
        error: uncertain
          ? "Session creation could not be confirmed. Refresh the session before trying again."
          : getErrorMessage(
              error,
              "Unable to start your experience."
            ),
      });

      return { success: false };
    } finally {
      if (version === requestVersion) {
        set({ isStarting: false });
      }
    }
  },

  async cancelSession() {
    const state = get();

    const credential = getCredential();

    if (
      !credential ||
      !state.session ||
      state.session.status !== "ACTIVE" ||
      state.isLoading ||
      state.isStarting ||
      state.isCancelling ||
      state.needsRefresh
    ) {
      return { success: false };
    }

    const sessionId = state.session.id;

    try {
      if (
        sessionStorage.getItem(
          `brew-bloom-pending-order:${sessionId}`
        )
      ) {
        set({
          error: "Please confirm your pending order before cancelling."
        });

        return { success: false };
      }
    } catch {
      set({
        error: "Unable to verify pending orders. Please reload."
      });

      return { success: false };
    }

    const version = ++requestVersion;

    set({
      isCancelling: true,
      error: "",
    });

    try {
      await kioskSessionService.cancelSession(
        credential,
        sessionId
      );

      if (
        version !== requestVersion ||
        credential !== getCredential()
      ) {
        return { success: false };
      }

      set({
        session: null,
        needsRefresh: false,
        error: "",
      });

      return { success: true };
    } catch (error) {
      if (version !== requestVersion) {
        return { success: false };
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return { success: false };
      }

      const uncertain =
        !error.response ||
        error.response.status >= 500;

      set({
        needsRefresh: uncertain,
        error: uncertain
          ? "Cancellation could not be confirmed. Refresh the session."
          : getErrorMessage(
              error,
              "Unable to cancel this session."
            ),
      });

      return { success: false };
    } finally {
      if (version === requestVersion) {
        set({ isCancelling: false });
      }
    }
  },

  clearError() {
    set({ error: "" });
  },

  resetSession() {
    requestVersion++;

    set({
      session: null,
      initialized: false,
      isLoading: false,
      isStarting: false,
      isCancelling: false,
      needsRefresh: false,
      error: "",
    });
  },
}));

// Clear customer session data when the device
// credential changes or the device is revoked.

useDeviceStore.subscribe((state, previousState) => {
  if (state.credential !== previousState.credential) {
    useTableSessionStore.getState().resetSession();
  }
});

export default useTableSessionStore;