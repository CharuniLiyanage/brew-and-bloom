import { useEffect, useMemo, useState } from "react";

import priceService from "../services/priceService";
import useDeviceStore from "../store/deviceStore";
import useTableSessionStore from "../store/tableSessionStore";

const PRICE_DEBOUNCE_MS = 350;

export default function useCoffeePrice({
  productId,
  productSizeId = null,
  customizationOptionIds = [],
  quantity = 1,
  enabled = false,
}) {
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

  const sessionLoading = useTableSessionStore(
    (state) => state.isLoading
  );

  const sessionStarting = useTableSessionStore(
    (state) => state.isStarting
  );

  const sessionCancelling = useTableSessionStore(
    (state) => state.isCancelling
  );

  const sessionNeedsRefresh = useTableSessionStore(
    (state) => state.needsRefresh
  );

  const [result, setResult] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const sessionId = session?.id || null;

  const canCalculate = Boolean(
    enabled &&
      credential &&
      deviceInitialized &&
      !connectionError &&
      device?.id &&
      device.status === "ACTIVE" &&
      device.tableActive &&
      device.operationalStatus === "OPERATIONAL" &&
      sessionInitialized &&
      !sessionLoading &&
      !sessionStarting &&
      !sessionCancelling &&
      !sessionNeedsRefresh &&
      sessionId &&
      session.open &&
      session.status === "ACTIVE" &&
      session.deviceId === device.id &&
      session.tableId === device.tableId
  );

  const requestKey = useMemo(() => {
    if (
      !canCalculate ||
      !productId ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      return null;
    }

    return JSON.stringify({
      productId,
      productSizeId: productSizeId || null,
      customizationOptionIds: [
        ...customizationOptionIds,
      ].sort(),
      quantity,
    });
  }, [
    canCalculate,
    productId,
    productSizeId,
    customizationOptionIds,
    quantity,
  ]);

  const calculationKey = requestKey
    ? `${sessionId}:${requestKey}:${retryCount}`
    : null;

  useEffect(() => {
    if (
      !requestKey ||
      !calculationKey ||
      !credential ||
      !sessionId
    ) {
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        const payload = JSON.parse(requestKey);

        const response =
          await priceService.calculatePrice(
            payload,
            {
              credential,
              sessionId,
              signal: controller.signal,
            }
          );

        if (controller.signal.aborted) {
          return;
        }

        if (
          useDeviceStore.getState().credential !==
            credential ||
          useTableSessionStore.getState().session?.id !==
            sessionId
        ) {
          return;
        }

        if (
          response.productId !== payload.productId ||
          (response.productSizeId || null) !==
            payload.productSizeId ||
          response.quantity !== payload.quantity ||
          response.currency !== "LKR" ||
          response.totalPrice == null ||
          !Number.isFinite(Number(response.totalPrice)) ||
          Number(response.totalPrice) < 0
        ) {
          throw new Error(
            "Invalid price calculation response."
          );
        }

        setResult({
          key: calculationKey,
          credential,
          data: response,
          error: "",
        });

      } catch (error) {
        if (
          controller.signal.aborted ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        if (
          useDeviceStore.getState().credential !==
            credential ||
          useTableSessionStore.getState().session?.id !==
            sessionId
        ) {
          return;
        }

        setResult({
          key: calculationKey,
          credential,
          data: null,
          error:
            error.response?.status === 401
              ? "Device authentication failed. Please reconnect your table device."
              : error.response?.data?.message ||
                error.message ||
                "Unable to calculate the price.",
        });
      }
    }, PRICE_DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    requestKey,
    calculationKey,
    credential,
    sessionId,
  ]);

  const currentResult =
    calculationKey &&
    result?.key === calculationKey &&
    result?.credential === credential
      ? result
      : null;

  const price = currentResult?.data || null;

  const priceError =
    enabled && !canCalculate
      ? "An active table session is required."
      : currentResult?.error || "";

  const isCalculating =
    Boolean(calculationKey) && !currentResult;

  const isPriceReady =
    Boolean(price) &&
    canCalculate &&
    !isCalculating &&
    !priceError;

  function retryPrice() {
    setRetryCount((previous) => previous + 1);
  }

  return {
    price,
    priceError,
    isCalculating,
    isPriceReady,
    retryPrice,
  };
}