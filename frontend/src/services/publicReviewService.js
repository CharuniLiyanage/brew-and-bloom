import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",

  timeout: 15000,
});

export const publicReviewService = {
  async getSummary(config = {}) {
    const response = await api.get(
      "/public/reviews/summary",
      config
    );

    return response.data;
  },

  async getReviews(page = 0, size = 6, config = {}) {
    const response = await api.get(
      "/public/reviews",
      {
        ...config,

        params: {
          page,
          size,
        },
      }
    );

    return response.data;
  },
};

export default publicReviewService;