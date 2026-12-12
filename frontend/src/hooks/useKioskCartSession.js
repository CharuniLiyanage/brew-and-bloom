import { useEffect } from "react";

import useDeviceStore from "../store/deviceStore";
import useTableSessionStore from "../store/tableSessionStore";
import useKioskCartStore from "../store/kioskCartStore";

export default function useKioskCartSession() {
  const credential = useDeviceStore(
    (state) => state.credential
  );

  const device = useDeviceStore(
    (state) => state.device
  );

  const deviceInitialized = useDeviceStore(
    (state) => state.initialized
  );

  const connectionError = useDeviceStore(
    (state) => state.connectionError
  );

  const session = useTableSessionStore(
    (state) => state.session
  );

  const sessionInitialized = useTableSessionStore(
    (state) => state.initialized
  );

  const sessionNeedsRefresh = useTableSessionStore(
    (state) => state.needsRefresh
  );

  const sessionLoading = useTableSessionStore(
    (state) => state.isLoading
  );

  const isStarting = useTableSessionStore(
    (state) => state.isStarting
  );

  const isCancelling = useTableSessionStore(
    (state) => state.isCancelling
  );

  const fetchCart = useKioskCartStore(
    (state) => state.fetchCart
  );

  const isActiveSession = Boolean(
    credential &&
      deviceInitialized &&
      !connectionError &&
      device?.tableActive &&
      device.operationalStatus === "OPERATIONAL" &&
      sessionInitialized &&
      !sessionNeedsRefresh &&
      !sessionLoading &&
      !isStarting &&
      !isCancelling &&
      session?.id &&
      session.open &&
      session.status === "ACTIVE" &&
      session.deviceId === device.id &&
      session.tableId === device.tableId
  );

  const sessionId = session?.id;

  useEffect(() => {
    if (!isActiveSession || !sessionId) {
      return;
    }

    fetchCart({
      force: true,
    });
  }, [
    isActiveSession,
    sessionId,
    credential,
    fetchCart,
  ]);

  return {
    device,
    session,
    sessionId,
    isActiveSession,

    isConnected: Boolean(
      credential &&
        deviceInitialized &&
        device &&
        !connectionError
    ),

    isSessionReady:
      sessionInitialized &&
      !sessionNeedsRefresh &&
      !sessionLoading,

    canOrder: isActiveSession,
  };
}