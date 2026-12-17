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

function adminConfig(accessToken, config = {}) {
  if (!accessToken) {
    throw new Error("Admin authentication required.");
  }

  return {
    ...config,

    headers: {
      ...config.headers,
      Authorization: `Bearer ${accessToken}`,
    },
  };
}

export const adminReviewService = {
  async getReviews(accessToken, config = {}) {
    const response = await api.get(
      "/admin/reviews",
      adminConfig(accessToken, config)
    );

    return response.data;
  },

  async getSummary(accessToken, config = {}) {
    const response = await api.get(
      "/admin/reviews/summary",
      adminConfig(accessToken, config)
    );

    return response.data;
  },

  async moderateReview(
    accessToken,
    reviewId,
    publicationStatus,
    config = {}
  ) {
    if (!reviewId) {
      throw new Error("Review ID is required.");
    }

    if (
      !["PUBLISHED", "HIDDEN"].includes(
        publicationStatus
      )
    ) {
      throw new Error("Invalid publication status.");
    }

    await api.patch(
      `/admin/reviews/${encodeURIComponent(reviewId)}/moderation`,

      {
        publicationStatus,
      },

      adminConfig(accessToken, config)
    );
  },
};

export default adminReviewService;