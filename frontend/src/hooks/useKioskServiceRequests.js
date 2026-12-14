import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import kioskServiceRequestService from "../services/kioskServiceRequestService";

const POLLING_INTERVAL = 5000;

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

function getDismissedRequestId(storageKey) {
  try {
    return window.sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

export default function useKioskServiceRequests(
  credential,
  sessionId
) {
  const storageKey =
    `brew-and-bloom:service-request:dismissed:${sessionId}`;

  const [request, setRequest] = useState(null);

  const [dismissedId, setDismissedId] = useState(
    () => getDismissedRequestId(storageKey)
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [error, setError] = useState("");

  const mounted = useRef(false);
  const busy = useRef(false);
  const version = useRef(0);

  // ==========================================
  // REFRESH CURRENT REQUEST
  // ==========================================

  const refreshRequest = useCallback(async () => {
    if (!credential || !sessionId || busy.current) {
      return;
    }

    busy.current = true;

    const currentVersion = ++version.current;

    try {
      const data =
        await kioskServiceRequestService.getCurrentRequest(
          credential,
          sessionId
        );

      if (
        !mounted.current ||
        currentVersion !== version.current
      ) {
        return;
      }

      setRequest(data);
      setNeedsRefresh(false);
      setError("");
    } catch (err) {
      if (
        !mounted.current ||
        currentVersion !== version.current
      ) {
        return;
      }

      setNeedsRefresh(true);

      setError(
        getErrorMessage(
          err,
          "Unable to verify your service request."
        )
      );
    } finally {
      if (currentVersion === version.current) {
        busy.current = false;

        if (mounted.current) {
          setIsLoading(false);
        }
      }
    }
  }, [credential, sessionId]);

  // ==========================================
  // INITIALIZATION AND POLLING
  // ==========================================

  useEffect(() => {
    mounted.current = true;
    busy.current = false;

    setRequest(null);
    setDismissedId(
      getDismissedRequestId(storageKey)
    );

    setError("");
    setIsLoading(true);
    setIsMutating(false);
    setNeedsRefresh(false);

    if (!credential || !sessionId) {
      setIsLoading(false);

      return () => {
        mounted.current = false;
        version.current++;
      };
    }

    refreshRequest();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        refreshRequest();
      }
    }, POLLING_INTERVAL);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshRequest();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      mounted.current = false;
      version.current++;
      busy.current = false;

      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [
    credential,
    sessionId,
    storageKey,
    refreshRequest,
  ]);

  // ==========================================
  // REQUEST MUTATION
  // ==========================================

  async function mutateRequest(action, fallback) {
    if (
      !credential ||
      !sessionId ||
      busy.current ||
      isLoading ||
      needsRefresh
    ) {
      return false;
    }

    busy.current = true;

    const currentVersion = ++version.current;

    setIsMutating(true);
    setError("");

    try {
      const data = await action();

      if (
        !mounted.current ||
        currentVersion !== version.current
      ) {
        return false;
      }

      setRequest(data);
      setNeedsRefresh(false);

      return true;
    } catch (err) {
      if (
        !mounted.current ||
        currentVersion !== version.current
      ) {
        return false;
      }

      setNeedsRefresh(true);

      setError(
        getErrorMessage(err, fallback)
      );

      return false;
    } finally {
      if (currentVersion === version.current) {
        busy.current = false;

        if (mounted.current) {
          setIsMutating(false);
        }
      }
    }
  }

  // ==========================================
  // REQUEST STATUS
  // ==========================================

  const hasActiveRequest =
    request?.status === "PENDING" ||
    request?.status === "ACCEPTED";

  const isTerminal =
    request?.status === "CANCELLED" ||
    request?.status === "COMPLETED";

  // ==========================================
  // DISMISS COMPLETED OR CANCELLED REQUEST
  // ==========================================

  const dismissTerminalRequest = useCallback(() => {
    if (!isTerminal || !request?.id) {
      return;
    }

    const id = String(request.id);

    setDismissedId(id);

    try {
      window.sessionStorage.setItem(
        storageKey,
        id
      );
    } catch {
      // In-memory dismissal still works
      // if sessionStorage is unavailable.
    }
  }, [isTerminal, request?.id, storageKey]);

  // Hide previously dismissed terminal requests.
  // Keep the original request for backend synchronization.

  const visibleRequest =
    isTerminal &&
    String(request.id) === dismissedId
      ? null
      : request;

  // ==========================================
  // CREATE SERVICE REQUEST
  // ==========================================

  async function createRequest(requestType) {
    if (hasActiveRequest) {
      return false;
    }

    return mutateRequest(
      () =>
        kioskServiceRequestService.createRequest(
          credential,
          sessionId,
          requestType
        ),
      "Unable to confirm your request. Please refresh."
    );
  }

  // ==========================================
  // CANCEL SERVICE REQUEST
  // ==========================================

  async function cancelRequest() {
    if (
      !request?.id ||
      request.status !== "PENDING"
    ) {
      return false;
    }

    return mutateRequest(
      () =>
        kioskServiceRequestService.cancelRequest(
          credential,
          sessionId,
          request.id
        ),
      "Unable to confirm cancellation. Please refresh."
    );
  }

  // ==========================================
  // RETURN HOOK STATE AND ACTIONS
  // ==========================================

  return {
    request: visibleRequest,
    isLoading,
    isMutating,
    needsRefresh,
    error,
    hasActiveRequest,
    createRequest,
    cancelRequest,
    refreshRequest,
    dismissTerminalRequest,
  };
}