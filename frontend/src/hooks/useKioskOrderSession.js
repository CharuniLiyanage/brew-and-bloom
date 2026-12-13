import { useEffect } from "react";

import useDeviceStore from "../store/deviceStore";
import useTableSessionStore from "../store/tableSessionStore";
import useKioskOrderStore from "../store/kioskOrderStore";

export default function useKioskOrderSession() {
  const credential = useDeviceStore(
    (state) => state.credential
  );

  const session = useTableSessionStore(
    (state) => state.session
  );

  const initialized = useTableSessionStore(
    (state) => state.initialized
  );

  const fetchOrders = useKioskOrderStore(
    (state) => state.fetchOrders
  );

  useEffect(() => {
    if (
      !credential ||
      !initialized ||
      !session?.id ||
      !session.open
    ) {
      return;
    }

    fetchOrders();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchOrders();
      }
    }, 10000);

    return () => window.clearInterval(interval);
  }, [
    credential,
    initialized,
    session?.id,
    session?.open,
    fetchOrders,
  ]);
}