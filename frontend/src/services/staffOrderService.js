import api from "./api";
import useAuthStore from "../store/authStore";

export function staffConfig() {
  const {
    accessToken,
    expiresAt,
    isAuthenticated,
    user,
  } = useAuthStore.getState();

  if (
    !isAuthenticated ||
    !accessToken ||
    !expiresAt ||
    Date.now() >= expiresAt ||
    !["ADMIN", "CASHIER", "BARISTA", "WAITER"].includes(
      user?.role
    )
  ) {
    throw new Error("Please sign in as an authorized staff member.");
  }

  return {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  };
}

const staffOrderService = {
  async getOrders(status) {
    const response = await api.get("/staff/orders", {
      ...staffConfig(),
      params: status ? { status } : {},
    });

    return response.data;
  },

  async getOrder(orderId) {
    const response = await api.get(
      `/staff/orders/${orderId}`,
      staffConfig()
    );

    return response.data;
  },

  async updateStatus(orderId, status) {
    const response = await api.patch(
      `/staff/orders/${orderId}/status`,
      { status },
      staffConfig()
    );

    return response.data;
  },

  async cancelOrder(orderId, reason) {
    const response = await api.patch(
      `/staff/orders/${orderId}/cancel`,
      { reason },
      staffConfig()
    );

    return response.data;
  },
};

export default staffOrderService;