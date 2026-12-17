import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

function deviceConfig(credential, config = {}) {
  if (!credential) {
    throw new Error("Device authentication required.");
  }

  return {
    ...config,
    headers: {
      ...config.headers,
      Authorization: `Device ${credential}`,
    },
  };
}

export const kioskCompletionService = {
  async getCompletion(
    credential,
    sessionId,
    config = {}
  ) {
    if (!sessionId) {
      throw new Error("Session ID is required.");
    }

    const response = await api.get(
      `/kiosk/sessions/${encodeURIComponent(sessionId)}/completion`,
      deviceConfig(credential, config)
    );

    return response.data;
  },

  async submitReview(
    credential,
    sessionId,
    payload,
    config = {}
  ) {
    if (!sessionId) {
      throw new Error("Session ID is required.");
    }

    const { foodRating, serviceRating, comment } =
      payload;

    if (
      !Number.isInteger(foodRating) ||
      foodRating < 1 ||
      foodRating > 5 ||
      !Number.isInteger(serviceRating) ||
      serviceRating < 1 ||
      serviceRating > 5
    ) {
      throw new Error(
        "Please provide both ratings between 1 and 5."
      );
    }

    const normalizedComment = (comment ?? "").trim();

    if (normalizedComment.length > 500) {
      throw new Error(
        "Feedback cannot exceed 500 characters."
      );
    }

    const response = await api.post(
      `/kiosk/sessions/${encodeURIComponent(sessionId)}/reviews`,
      {
        foodRating,
        serviceRating,
        comment: normalizedComment || null,

        publicationConsent:
          Boolean(normalizedComment) &&
          payload.publicationConsent === true,
      },
      deviceConfig(credential, config)
    );

    return response.data;
  },
};

export default kioskCompletionService;