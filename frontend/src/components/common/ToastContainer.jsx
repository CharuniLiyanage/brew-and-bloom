import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";

import Notification from "./Notification";
import useToastStore from "../../store/toastStore";

function ToastItem({ toast }) {
  const removeToast = useToastStore(
    (state) => state.removeToast
  );

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (
      toast.duration <= 0 ||
      hovered ||
      focused
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      removeToast(toast.id);
    }, toast.duration);

    return () => window.clearTimeout(timer);
  }, [
    toast.id,
    toast.duration,
    hovered,
    focused,
    removeToast,
  ]);

  return (
    <div
      className="pointer-events-auto animate-fade-in"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
    >
      <Notification
        type={toast.type}
        title={toast.title}
        message={toast.message}
        onDismiss={() => removeToast(toast.id)}
      />
    </div>
  );
}

export default function ToastContainer() {
  const location = useLocation();

  const toasts = useToastStore(
    (state) => state.toasts
  );

  const clearToasts = useToastStore(
    (state) => state.clearToasts
  );

  useEffect(() => {
    clearToasts();
  }, [location.pathname, clearToasts]);

  if (!toasts.length) return null;

  return createPortal(
    <div
      aria-label="Notifications"
      className="
        pointer-events-none fixed inset-x-4
        top-4 z-[1000] flex max-h-[85dvh]
        flex-col gap-3 overflow-y-auto
        sm:left-auto sm:right-6 sm:top-6
        sm:w-[400px]
        print:hidden
      "
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
        />
      ))}
    </div>,
    document.body
  );
}