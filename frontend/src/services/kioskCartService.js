import axios from "axios";

const kioskApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

function createConfig(credential, sessionId, config = {}) {
  if (!credential || !sessionId) {
    throw new Error("An active table session is required.");
  }

  return {
    ...config,

    headers: {
      ...config.headers,
      Authorization: `Device ${credential}`,
    },

    params: {
      ...config.params,
      sessionId,
    },
  };
}

const kioskCartService = {
  async getCart(credential, sessionId, config = {}) {
    const response = await kioskApi.get(
      "/kiosk/cart",
      createConfig(credential, sessionId, config)
    );

    return response.data;
  },

  async addItem(
    credential,
    sessionId,
    payload,
    config = {}
  ) {
    const response = await kioskApi.post(
      "/kiosk/cart/items",
      payload,
      createConfig(credential, sessionId, config)
    );

    return response.data;
  },

  async updateItem(
    credential,
    sessionId,
    itemId,
    payload,
    config = {}
  ) {
    const response = await kioskApi.put(
      `/kiosk/cart/items/${encodeURIComponent(itemId)}`,
      payload,
      createConfig(credential, sessionId, config)
    );

    return response.data;
  },

  async updateQuantity(
    credential,
    sessionId,
    itemId,
    quantity,
    config = {}
  ) {
    const response = await kioskApi.patch(
      `/kiosk/cart/items/${encodeURIComponent(itemId)}/quantity`,
      { quantity },
      createConfig(credential, sessionId, config)
    );

    return response.data;
  },

  async removeItem(
    credential,
    sessionId,
    itemId,
    config = {}
  ) {
    const response = await kioskApi.delete(
      `/kiosk/cart/items/${encodeURIComponent(itemId)}`,
      createConfig(credential, sessionId, config)
    );

    return response.data;
  },

  async clearCart(
    credential,
    sessionId,
    config = {}
  ) {
    const response = await kioskApi.delete(
      "/kiosk/cart",
      createConfig(credential, sessionId, config)
    );

    return response.data;
  },
};

export { kioskCartService };
export default kioskCartService;