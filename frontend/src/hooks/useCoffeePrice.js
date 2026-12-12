import { useEffect, useMemo, useState } from "react";
import priceService from "../services/priceService";

const PRICE_DEBOUNCE_MS = 350;

export default function useCoffeePrice({
  productId,
  productSizeId = null,
  customizationOptionIds = [],
  quantity = 1,
  enabled = false,
}) {
  const [result, setResult] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // Stable request key for the current configuration.
  const requestKey = useMemo(() => {
    if (
      !enabled ||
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
    enabled,
    productId,
    productSizeId,
    customizationOptionIds,
    quantity,
  ]);

  // Retry requests must not reuse previous results.
  const calculationKey = requestKey
    ? `${requestKey}:${retryCount}`
    : null;

  useEffect(() => {
    if (!requestKey || !calculationKey) {
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        const payload = JSON.parse(requestKey);

        const response = await priceService.calculatePrice(
          payload,
          {
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) {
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

        setResult({
          key: calculationKey,
          data: null,
          error:
            error.response?.data?.message ||
            error.message ||
            "Unable to calculate the price. Please try again.",
        });
      }
    }, PRICE_DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [requestKey, calculationKey]);

  const currentResult =
    calculationKey &&
    result?.key === calculationKey
      ? result
      : null;

  const price = currentResult?.data || null;
  const priceError = currentResult?.error || "";

  const isCalculating =
    Boolean(calculationKey) && !currentResult;

  const isPriceReady =
    Boolean(price) &&
    !isCalculating &&
    !priceError &&
    enabled;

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