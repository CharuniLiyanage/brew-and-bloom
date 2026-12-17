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

function deviceConfig(credential, config = {}) {
  return {
    ...config,
    headers: {
      ...config.headers,
      Authorization: `Device ${credential}`,
    },
  };
}

export const kioskSessionService = {
  async getCurrentSession(credential, config = {}) {
    const response = await kioskApi.get(
      "/kiosk/sessions/current",
      deviceConfig(credential, config)
    );

    return response.status === 204
      ? null
      : response.data;
  },

  async startSession(credential, guestCount) {
    const response = await kioskApi.post(
      "/kiosk/sessions/start",
      { guestCount },
      deviceConfig(credential)
    );

    return response.data;
  },

  async cancelSession(credential, sessionId) {
    const response = await kioskApi.post(
      `/kiosk/sessions/${sessionId}/cancel`,
      null,
      deviceConfig(credential)
    );

    return response.data;
  },
};

export default kioskSessionService;