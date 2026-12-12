import axios from "axios";

const priceApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

const priceService = {
  async calculatePrice(payload, config = {}) {
    const response = await priceApi.post(
      "/menu/calculate-price",
      payload,
      config
    );

    return response.data;
  },
};

export { priceService };
export default priceService;