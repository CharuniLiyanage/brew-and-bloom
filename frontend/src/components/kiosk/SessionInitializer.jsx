import { useEffect } from "react";

import useDeviceStore from "../../store/deviceStore";
import useTableSessionStore from "../../store/tableSessionStore";

export default function SessionInitializer() {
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

  return null;
}