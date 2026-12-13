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
  async calculatePrice(
    payload,
    {
      credential,
      sessionId,
      ...config
    } = {}
  ) {
    if (!credential || !sessionId) {
      throw new Error(
        "An active table session is required."
      );
    }

    const response = await priceApi.post(
      "/kiosk/calculate-price",
      payload,
      {
        ...config,

        headers: {
          ...config.headers,
          Authorization: `Device ${credential}`,
        },

        params: {
          ...config.params,
          sessionId,
        },
      }
    );

    return response.data;
  },
};

export { priceService };
export default priceService;