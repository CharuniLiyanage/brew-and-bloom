import { create } from "zustand";

import kioskDeviceService from "../services/kioskDeviceService";

const STORAGE_KEY = "brew-and-bloom-table-device";

function readCredential() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

let requestVersion = 0;

export const useDeviceStore = create((set, get) => ({
  credential: readCredential(),

  device: null,

  initialized: false,

  isLoading: false,

  isPairing: false,

  connectionError: "",

  pairingError: "",

  async initialize() {
    const credential = get().credential;

    if (!credential) {
      set({
        initialized: true,
        device: null,
      });

      return;
    }

    const version = ++requestVersion;

    set({
      isLoading: true,
      connectionError: "",
    });

    try {
      const device =
        await kioskDeviceService.getDevice(credential);

      if (version !== requestVersion) return;

      set({
        device,
        initialized: true,
        connectionError: "",
      });
    } catch (error) {
      if (version !== requestVersion) return;

      if (error.response?.status === 401) {
        get().clearDevice();
      } else {
        set({
          initialized: true,
          connectionError:
            "Unable to connect to the café server.",
        });
      }
    } finally {
      if (version === requestVersion) {
        set({ isLoading: false });
      }
    }
  },

  async pairDevice(payload) {
    if (get().isPairing) {
      return { success: false };
    }

    const version = ++requestVersion;

    set({
      isPairing: true,
      pairingError: "",
    });

    try {
      const response =
        await kioskDeviceService.pairDevice(payload);

      if (version !== requestVersion) {
        return { success: false };
      }

      const { deviceCredential, ...device } = response;

      if (!deviceCredential) {
        throw new Error("Missing device credential");
      }

      try {
        localStorage.setItem(
          STORAGE_KEY,
          deviceCredential
        );
      } catch {
        // Keep the credential in memory for this visit.
      }

      set({
        credential: deviceCredential,
        device,
        initialized: true,
        connectionError: "",
        pairingError: "",
      });

      return { success: true };
    } catch (error) {
      if (version !== requestVersion) {
        return { success: false };
      }

      const message =
        error.response?.status === 401
          ? "Invalid, expired or already used pairing code."
          : getErrorMessage(
              error,
              "Pairing could not be confirmed. Contact your administrator before retrying."
            );

      set({ pairingError: message });

      return { success: false };
    } finally {
      if (version === requestVersion) {
        set({ isPairing: false });
      }
    }
  },

  async sendHeartbeat() {
    const credential = get().credential;

    if (!credential || get().isPairing) return;

    const version = requestVersion;

    try {
      const device =
        await kioskDeviceService.heartbeat(credential);

      if (
        version !== requestVersion ||
        get().credential !== credential
      ) {
        return;
      }

      set({
        device,
        connectionError: "",
      });
    } catch (error) {
      if (version !== requestVersion) return;

      if (error.response?.status === 401) {
        get().clearDevice();
      } else {
        set({
          connectionError:
            "Connection interrupted. Reconnecting...",
        });
      }
    }
  },

  clearDevice() {
    requestVersion++;

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage may be unavailable.
    }

    set({
      credential: null,
      device: null,
      initialized: true,
      isLoading: false,
      isPairing: false,
      connectionError: "",
      pairingError: "",
    });
  },
}));

export default useDeviceStore;