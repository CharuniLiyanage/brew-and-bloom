import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import useDeviceStore from "../store/deviceStore";
import useTableSessionStore from "../store/tableSessionStore";
import useKioskCompletionStore from "../store/kioskCompletionStore";

export default function useKioskPaymentCompletion() {
  const navigate = useNavigate();

  const credential = useDeviceStore(
    (state) => state.credential
  );

  const session = useTableSessionStore(
    (state) => state.session
  );

  const initialized = useTableSessionStore(
    (state) => state.initialized
  );

  const completion = useKioskCompletionStore(
    (state) => state.completion
  );

  const checkCompletion = useKioskCompletionStore(
    (state) => state.checkCompletion
  );

  useEffect(() => {
    if (
      !credential ||
      !initialized ||
      !session?.id ||
      !session.open ||
      session.status !== "BILL_REQUESTED" ||
      completion?.paymentSuccessful
    ) {
      return;
    }

    function check() {
      if (document.visibilityState === "visible") {
        checkCompletion();
      }
    }

    check();

    const interval = window.setInterval(
      check,
      3000
    );

    document.addEventListener(
      "visibilitychange",
      check
    );

    return () => {
      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        check
      );
    };
  }, [
    credential,
    initialized,
    session?.id,
    session?.open,
    session?.status,
    completion?.paymentSuccessful,
    checkCompletion,
  ]);

  useEffect(() => {
    if (
      credential &&
      completion?.paymentSuccessful === true &&
      completion.sessionId === session?.id
    ) {
      navigate("/kiosk/payment-success", {
        replace: true,
      });
    }
  }, [
    credential,
    completion,
    session?.id,
    navigate,
  ]);
}