import { useEffect } from "react";

import useDeviceStore from "../../store/deviceStore";

export default function DeviceInitializer() {
  const initialize = useDeviceStore(
    (state) => state.initialize
  );

  const credential = useDeviceStore(
    (state) => state.credential
  );

  const initialized = useDeviceStore(
    (state) => state.initialized
  );

  const sendHeartbeat = useDeviceStore(
    (state) => state.sendHeartbeat
  );

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!credential || !initialized) return;

    let running = false;

    async function heartbeat() {
      if (running) return;

      running = true;

      try {
        await sendHeartbeat();
      } finally {
        running = false;
      }
    }

    heartbeat();

    const interval = window.setInterval(
      heartbeat,
      30000
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [credential, initialized, sendHeartbeat]);

  return null;
}