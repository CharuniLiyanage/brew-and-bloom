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

export const kioskDeviceService = {
  async pairDevice(payload) {
    const response = await kioskApi.post(
      "/kiosk/devices/pair",
      payload
    );

    return response.data;
  },

  async getDevice(credential, config = {}) {
    const response = await kioskApi.get(
      "/kiosk/device",
      {
        ...config,
        headers: {
          Authorization: `Device ${credential}`,
        },
      }
    );

    return response.data;
  },

  async heartbeat(credential, config = {}) {
    const response = await kioskApi.post(
      "/kiosk/device/heartbeat",
      null,
      {
        ...config,
        headers: {
          Authorization: `Device ${credential}`,
        },
      }
    );

    return response.data;
  },
};

export default kioskDeviceService;