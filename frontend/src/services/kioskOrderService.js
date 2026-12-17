import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",
  timeout: 15000,
});

function config(credential, sessionId, options = {}) {
  return {
    signal: options.signal,
    params: { sessionId },
    headers: {
      Authorization: `Device ${credential}`,
      "Content-Type": "application/json",
    },
  };
}

const kioskOrderService = {
  async placeOrder(credential, sessionId, payload, options) {
    const response = await api.post(
      "/kiosk/orders",
      payload,
      config(credential, sessionId, options)
    );

    return response.data;
  },

  async getOrders(credential, sessionId, options) {
    const response = await api.get(
      "/kiosk/orders",
      config(credential, sessionId, options)
    );

    return response.data;
  },

  async getOrder(credential, sessionId, orderId, options) {
    const response = await api.get(
      `/kiosk/orders/${orderId}`,
      config(credential, sessionId, options)
    );

    return response.data;
  },
};

export default kioskOrderService;