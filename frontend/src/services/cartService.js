import api from "./api";

const cartService = {
  async getCart(config = {}) {
    const response = await api.get("/cart", config);

    return response.data;
  },

  async addItem(payload, config = {}) {
    const response = await api.post(
      "/cart/items",
      payload,
      config
    );

    return response.data;
  },

  async updateItem(itemId, payload, config = {}) {
    const response = await api.put(
      `/cart/items/${encodeURIComponent(itemId)}`,
      payload,
      config
    );

    return response.data;
  },

  async updateQuantity(itemId, quantity, config = {}) {
    const response = await api.patch(
      `/cart/items/${encodeURIComponent(itemId)}/quantity`,
      { quantity },
      config
    );

    return response.data;
  },

  async removeItem(itemId, config = {}) {
    const response = await api.delete(
      `/cart/items/${encodeURIComponent(itemId)}`,
      config
    );

    return response.data;
  },

  async clearCart(config = {}) {
    const response = await api.delete(
      "/cart",
      config
    );

    return response.data;
  },
};

export { cartService };
export default cartService;