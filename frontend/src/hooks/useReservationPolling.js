import { useEffect, useRef } from "react";

export default function useReservationPolling({
  onRefresh,
  enabled = true,
  interval = 5000,
}) {
  const callbackRef = useRef(onRefresh);
  const runningRef = useRef(false);

  useEffect(() => {
    callbackRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    if (!enabled) return;

    let disposed = false;

    async function refresh() {
      if (
        disposed ||
        runningRef.current ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      runningRef.current = true;

      try {
        await callbackRef.current?.();
      } catch (error) {
        console.error(
          "Reservation polling failed:",
          error
        );
      } finally {
        runningRef.current = false;
      }
    }

    const timer = window.setInterval(
      refresh,
      interval
    );

    function handleVisibilityChange() {
      if (
        document.visibilityState === "visible"
      ) {
        refresh();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      disposed = true;

      window.clearInterval(timer);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [enabled, interval]);
}