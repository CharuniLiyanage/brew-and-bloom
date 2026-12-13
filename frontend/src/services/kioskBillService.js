import axios from "axios";

const billApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",
  timeout: 15000,
});

const kioskBillService = {
  async requestBill(credential, sessionId) {
    const response = await billApi.post(
      "/kiosk/bills/request",
      null,
      {
        headers: {
          Authorization: `Device ${credential}`,
        },
        params: { sessionId },
      }
    );

    return response.data;
  },

  async getCurrentBill(credential, sessionId) {
    const response = await billApi.get(
      "/kiosk/bills/current",
      {
        headers: {
          Authorization: `Device ${credential}`,
        },
        params: { sessionId },
      }
    );

    return response.data;
  },
};

export default kioskBillService;