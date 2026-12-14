
import api from "./api";
import { staffConfig } from "./staffOrderService";

const BASE_PATH = "/staff/service-requests";

const staffServiceRequestService = {
  // Get all active service requests
  async getActiveRequests() {
    const response = await api.get(
      BASE_PATH,
      staffConfig()
    );

    return response.data;
  },

  // Accept a service request
  async acceptRequest(requestId) {
    const response = await api.patch(
      `${BASE_PATH}/${requestId}/accept`,
      null,
      staffConfig()
    );

    return response.data;
  },

  // Complete a service request
  async completeRequest(requestId) {
    const response = await api.patch(
      `${BASE_PATH}/${requestId}/complete`,
      null,
      staffConfig()
    );

    return response.data;
  },
};

export default staffServiceRequestService;
