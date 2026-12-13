import { create } from "zustand";

import kioskCompletionService from "../services/kioskCompletionService";
import useDeviceStore from "./deviceStore";
import useTableSessionStore from "./tableSessionStore";

let requestVersion = 0;

const initialState = {
  completion: null,
  isChecking: false,
  isSubmitting: false,
  isFinishing: false,
  error: "",
  reviewError: "",
  reviewSubmitted: false,
  pendingReview: null,
};

function getContext() {
  const { credential, device, initialized, connectionError } =
    useDeviceStore.getState();

  const sessionState = useTableSessionStore.getState();
  const session = sessionState.session;

  if (
    !credential ||
    !initialized ||
    connectionError ||
    !device?.tableActive ||
    device.operationalStatus !== "OPERATIONAL" ||
    !sessionState.initialized ||
    sessionState.isLoading ||
    sessionState.needsRefresh ||
    sessionState.isStarting ||
    sessionState.isCancelling ||
    !session?.id ||
    !session.open ||
    session.status !== "BILL_REQUESTED" ||
    session.deviceId !== device.id ||
    session.tableId !== device.tableId
  ) {
    return null;
  }

  return {
    credential,
    sessionId: session.id,
    deviceId: device.id,
  };
}

function sameContext(context) {
  const current = getContext();

  return (
    current?.credential === context.credential &&
    current?.sessionId === context.sessionId &&
    current?.deviceId === context.deviceId
  );
}

function validMoney(value) {
  return (
    value !== null &&
    value !== undefined &&
    value !== "" &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0
  );
}

function validateCompletion(response, context) {
  if (
    !response?.billId ||
    response.sessionId !== context.sessionId ||
    response.currency !== "LKR" ||
    !validMoney(response.subtotal) ||
    !validMoney(response.serviceCharge) ||
    !validMoney(response.totalAmount) ||
    !validMoney(response.paidAmount)
  ) {
    throw new Error("Invalid completion response.");
  }

  if (response.paymentSuccessful === true) {
    if (
      response.sessionStatus !== "CLOSED" ||
      Number(response.paidAmount) !==
        Number(response.totalAmount) ||
      !["CASH", "CARD"].includes(response.paymentMethod) ||
      !response.paidAt
    ) {
      throw new Error("Payment could not be verified.");
    }
  } else if (
    response.paymentSuccessful !== false ||
    response.sessionStatus !== "BILL_REQUESTED"
  ) {
    throw new Error("Unexpected payment status.");
  }

  return response;
}

const useKioskCompletionStore = create((set, get) => ({
  ...initialState,

  async checkCompletion() {
    const context = getContext();

    if (
      !context ||
      get().isChecking ||
      get().isSubmitting ||
      get().isFinishing ||
      get().completion?.paymentSuccessful
    ) {
      return;
    }

    const version = ++requestVersion;

    set({
      isChecking: true,
      error: "",
    });

    try {
      const response =
        await kioskCompletionService.getCompletion(
          context.credential,
          context.sessionId
        );

      if (
        version !== requestVersion ||
        !sameContext(context)
      ) {
        return;
      }

      const completion = validateCompletion(
        response,
        context
      );

      set({
        completion,
        reviewSubmitted:
          completion.reviewSubmitted === true,
        error: "",
      });
    } catch (error) {
      if (
        version !== requestVersion ||
        !sameContext(context)
      ) {
        return;
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return;
      }

      set({
        error:
          error.response?.data?.message ||
          "Unable to check payment status. Retrying...",
      });
    } finally {
      if (version === requestVersion) {
        set({ isChecking: false });
      }
    }
  },

  async submitReview(payload) {
    const context = getContext();
    const state = get();

    if (
      !context ||
      !state.completion?.paymentSuccessful ||
      state.completion.sessionId !== context.sessionId ||
      !state.completion.reviewAllowed ||
      state.reviewSubmitted ||
      state.isSubmitting ||
      state.isFinishing
    ) {
      return { success: false };
    }

    // Retry the original feedback if the previous
    // submission could not be confirmed.
    const review = state.pendingReview || {
      foodRating: payload.foodRating,
      serviceRating: payload.serviceRating,
      comment: (payload.comment || "").trim(),

      publicationConsent:
        Boolean((payload.comment || "").trim()) &&
        payload.publicationConsent === true,
    };

    const version = ++requestVersion;

    set({
      isSubmitting: true,
      reviewError: "",
      pendingReview: review,
    });

    try {
      const response =
        await kioskCompletionService.submitReview(
          context.credential,
          context.sessionId,
          review
        );

      if (
        version !== requestVersion ||
        !sameContext(context)
      ) {
        return { success: false };
      }

      if (
        !response?.id ||
        response.tableSessionId !== context.sessionId ||
        response.billId !== state.completion.billId ||
        response.foodRating !== review.foodRating ||
        response.serviceRating !== review.serviceRating ||
        response.publicationConsent !== review.publicationConsent
      ) {
        throw new Error("Invalid review response.");
      }

      set({
        reviewSubmitted: true,
        pendingReview: null,
        completion: {
          ...state.completion,
          reviewSubmitted: true,
          reviewAllowed: false,
        },
      });

      return { success: true };
    } catch (error) {
      if (
        version !== requestVersion ||
        !sameContext(context)
      ) {
        return { success: false };
      }

      if (error.response?.status === 401) {
        useDeviceStore.getState().clearDevice();
        return { success: false };
      }

      const uncertain =
        !error.response ||
        error.response.status >= 500 ||
        error.response.status === 409;

      set({
        pendingReview: uncertain ? review : null,
        reviewError: uncertain
          ? "Feedback could not be confirmed. Please retry."
          : error.response?.data?.message ||
            "Unable to submit feedback.",
      });

      return { success: false };
    } finally {
      if (version === requestVersion) {
        set({ isSubmitting: false });
      }
    }
  },

  async finishExperience() {
    const state = get();
    const context = getContext();

    if (
      !context ||
      !state.completion?.paymentSuccessful ||
      state.completion.sessionId !== context.sessionId ||
      state.isSubmitting ||
      state.isFinishing
    ) {
      return { success: false };
    }

    set({
      isFinishing: true,
      error: "",
    });

    // Invalidate outstanding completion requests.
    requestVersion++;

    // Reset customer session without removing device pairing.
    useTableSessionStore.getState().resetSession();

    // Verify whether the table has an open session.
    await useTableSessionStore.getState().initialize();

    set({ ...initialState });

    return { success: true };
  },

  resetCompletion() {
    requestVersion++;
    set({ ...initialState });
  },
}));

useDeviceStore.subscribe((current, previous) => {
  if (
    current.credential !== previous.credential ||
    current.device?.id !== previous.device?.id
  ) {
    useKioskCompletionStore.getState().resetCompletion();
  }
});

useTableSessionStore.subscribe((current, previous) => {
  if (
    current.session?.id !== previous.session?.id ||
    current.session?.open !== previous.session?.open
  ) {
    useKioskCompletionStore.getState().resetCompletion();
  }
});

export default useKioskCompletionStore;