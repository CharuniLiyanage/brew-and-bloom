
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import useAuthStore from "../store/authStore";
import staffServiceRequestService from "../services/staffServiceRequestService";

const POLLING_INTERVAL = 5000;

const ACTIVE_STATUSES = ["PENDING", "ACCEPTED"];

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

export default function useStaffServiceRequests(accessToken) {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [error, setError] = useState("");

  const mounted = useRef(false);
  const lock = useRef(false);
  const version = useRef(0);

  const sameAuth = useCallback(() => {
    return (
      mounted.current &&
      Boolean(accessToken) &&
      useAuthStore.getState().accessToken === accessToken
    );
  }, [accessToken]);

  const refreshRequests = useCallback(async () => {
    if (!sameAuth() || lock.current) return;

    lock.current = true;

    const currentVersion = ++version.current;

    setIsRefreshing(true);

    try {
      const result =
        await staffServiceRequestService.getActiveRequests();

      if (!Array.isArray(result)) {
        throw new Error("Invalid service request response.");
      }

      if (
        !sameAuth() ||
        version.current !== currentVersion
      ) {
        return;
      }

      setRequests(
        result.filter((request) =>
          ACTIVE_STATUSES.includes(request.status)
        )
      );

      setNeedsRefresh(false);
      setError("");
    } catch (err) {
      if (
        !sameAuth() ||
        version.current !== currentVersion
      ) {
        return;
      }

      setNeedsRefresh(true);

      setError(
        getErrorMessage(
          err,
          "Unable to load service requests."
        )
      );
    } finally {
      if (version.current === currentVersion) {
        lock.current = false;

        if (sameAuth()) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    }
  }, [sameAuth]);

  useEffect(() => {
    mounted.current = true;
    lock.current = false;

    setRequests([]);
    setIsLoading(true);
    setIsRefreshing(false);
    setBusyId(null);
    setNeedsRefresh(false);
    setError("");

    refreshRequests();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        refreshRequests();
      }
    }, POLLING_INTERVAL);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshRequests();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      mounted.current = false;
      version.current++;
      lock.current = false;

      window.clearInterval(timer);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [refreshRequests]);

  async function performAction(
    requestId,
    action,
    expectedStatus
  ) {
    if (
      !sameAuth() ||
      lock.current ||
      needsRefresh ||
      isLoading
    ) {
      return false;
    }

    lock.current = true;

    const currentVersion = ++version.current;

    setBusyId(requestId);
    setError("");

    try {
      const updated = await action();

      if (
        !sameAuth() ||
        version.current !== currentVersion
      ) {
        return false;
      }

      if (
        updated?.id !== requestId ||
        updated.status !== expectedStatus
      ) {
        throw new Error(
          "Service request update could not be verified."
        );
      }

      setRequests((previous) =>
        previous
          .map((request) =>
            request.id === updated.id
              ? updated
              : request
          )
          .filter((request) =>
            ACTIVE_STATUSES.includes(request.status)
          )
      );

      return true;
    } catch (err) {
      if (
        sameAuth() &&
        version.current === currentVersion
      ) {
        setNeedsRefresh(true);

        setError(
          getErrorMessage(
            err,
            "Request update could not be confirmed. Refresh before retrying."
          )
        );
      }

      return false;
    } finally {
      if (version.current === currentVersion) {
        lock.current = false;

        if (sameAuth()) {
          setBusyId(null);
        }
      }
    }
  }

  async function acceptRequest(requestId) {
    const request = requests.find(
      (item) => item.id === requestId
    );

    if (request?.status !== "PENDING") {
      return false;
    }

    return performAction(
      requestId,
      () =>
        staffServiceRequestService.acceptRequest(
          requestId
        ),
      "ACCEPTED"
    );
  }

  async function completeRequest(requestId) {
    const request = requests.find(
      (item) => item.id === requestId
    );

    if (request?.status !== "ACCEPTED") {
      return false;
    }

    return performAction(
      requestId,
      () =>
        staffServiceRequestService.completeRequest(
          requestId
        ),
      "COMPLETED"
    );
  }

  const pendingCount = requests.filter(
    (request) => request.status === "PENDING"
  ).length;

  const acceptedCount = requests.filter(
    (request) => request.status === "ACCEPTED"
  ).length;

  return {
    requests,
    pendingCount,
    acceptedCount,
    isLoading,
    isRefreshing,
    busyId,
    needsRefresh,
    error,
    refreshRequests,
    acceptRequest,
    completeRequest,
  };
}
