
import axios from "axios";

const serviceRequestApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

const BASE_PATH = "/kiosk/service-requests";

// Device authentication configuration
const kioskConfig = (credential, sessionId) => ({
  headers: {
    Authorization: `Device ${credential}`,
  },

  params: {
    sessionId,
  },
});

const kioskServiceRequestService = {
  // Create a new service request
  async createRequest(credential, sessionId, requestType) {
    const response = await serviceRequestApi.post(
      BASE_PATH,
      {
        requestType,
      },
      kioskConfig(credential, sessionId)
    );

    return response.data;
  },

  // Get the current active service request
  async getCurrentRequest(credential, sessionId) {
    const response = await serviceRequestApi.get(
      `${BASE_PATH}/current`,
      kioskConfig(credential, sessionId)
    );

    // No active service request
    if (response.status === 204) {
      return null;
    }

    return response.data;
  },

  // Cancel an existing service request
  async cancelRequest(credential, sessionId, requestId) {
    const response = await serviceRequestApi.patch(
      `${BASE_PATH}/${requestId}/cancel`,
      null,
      kioskConfig(credential, sessionId)
    );

    return response.data;
  },
};

export default kioskServiceRequestService;
