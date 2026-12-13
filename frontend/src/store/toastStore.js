import { create } from "zustand";

let nextToastId = 0;

const useToastStore = create((set, get) => ({
  toasts: [],

  addToast: ({
    type = "info",
    title,
    message,
    duration,
  }) => {
    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return null;
    }

    const id = ++nextToastId;

    const defaultDuration =
      type === "error" || type === "warning"
        ? 0
        : 5000;

    const toast = {
      id,
      type,
      title,
      message: message.trim(),
      duration:
        Number.isFinite(duration) && duration >= 0
          ? duration
          : defaultDuration,
    };

    set((state) => ({
      toasts: [...state.toasts, toast].slice(-4),
    }));

    return id;
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter(
        (toast) => toast.id !== id
      ),
    }));
  },

  clearToasts: () => set({ toasts: [] }),

  success: (message, title) =>
    get().addToast({
      type: "success",
      message,
      title,
    }),

  error: (message, title) =>
    get().addToast({
      type: "error",
      message,
      title,
    }),

  warning: (message, title) =>
    get().addToast({
      type: "warning",
      message,
      title,
    }),

  info: (message, title) =>
    get().addToast({
      type: "info",
      message,
      title,
    }),
}));

export default useToastStore;