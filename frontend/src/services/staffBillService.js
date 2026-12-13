import api from "./api";
import { staffConfig } from "./staffOrderService";

const staffBillService = {
  async getBills(status) {
    const response = await api.get("/staff/bills", {
      ...staffConfig(),
      params: status ? { status } : {},
    });

    return response.data;
  },

  async getBill(billId) {
    const response = await api.get(
      `/staff/bills/${billId}`,
      staffConfig()
    );

    return response.data;
  },

  async getPayments(billId) {
    const response = await api.get(
      `/staff/bills/${billId}/payments`,
      staffConfig()
    );

    return response.data;
  },

  async confirmPayment(billId, payload) {
    const response = await api.post(
      `/staff/bills/${billId}/payments`,
      payload,
      staffConfig()
    );

    return response.data;
  },
};

export default staffBillService;