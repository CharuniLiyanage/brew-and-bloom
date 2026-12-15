import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import useDeviceStore from "../../store/deviceStore";
import useTableSessionStore from "../../store/tableSessionStore";

const SESSION_POLL_INTERVAL = 5000;

export default function SessionInitializer() {
  const location = useLocation();

  const credential = useDeviceStore(
    (state) => state.credential
  );

  const deviceId = useDeviceStore(
    (state) => state.device?.id
  );

  const initialize = useTableSessionStore(
    (state) => state.initialize
  );

  const resetSession = useTableSessionStore(
    (state) => state.resetSession
  );

  const refreshIdleSession = useTableSessionStore(
    (state) => state.refreshIdleSession
  );

  const initialized = useTableSessionStore(
    (state) => state.initialized
  );

  const hasOpenSession = useTableSessionStore(
    (state) => Boolean(state.session?.open)
  );

  const needsRefresh = useTableSessionStore(
    (state) => state.needsRefresh
  );

  const isWelcomePage =
    location.pathname.replace(/\/+$/, "") === "/kiosk";

  useEffect(() => {
    if (!credential || !deviceId) {
      resetSession();
      return;
    }

    initialize();

  }, [
    credential,
    deviceId,
    initialize,
    resetSession,
  ]);

  useEffect(() => {
    if (
      !credential ||
      !deviceId ||
      !initialized ||
      !isWelcomePage ||
      hasOpenSession ||
      needsRefresh ||
      typeof refreshIdleSession !== "function"
    ) {
      return;
    }

    let running = false;
    let stopped = false;

    async function refresh() {
      if (
        stopped ||
        running ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      running = true;

      try {
        await refreshIdleSession();
      } finally {
        running = false;
      }
    }

    refresh();

    const interval = window.setInterval(
      refresh,
      SESSION_POLL_INTERVAL
    );

    document.addEventListener(
      "visibilitychange",
      refresh
    );

    return () => {
      stopped = true;

      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        refresh
      );
    };

  }, [
    credential,
    deviceId,
    initialized,
    isWelcomePage,
    hasOpenSession,
    needsRefresh,
    refreshIdleSession,
  ]);

  return null;
}