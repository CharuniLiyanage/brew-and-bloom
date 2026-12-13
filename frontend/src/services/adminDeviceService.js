import api from "./api";

export const adminDeviceService = {
  async generatePairingCode(tableId) {
    const response = await api.post(
      `/admin/tables/${tableId}/pairing-code`
    );

    return response.data;
  },

  async getDevices(tableId, config = {}) {
    const response = await api.get(
      `/admin/tables/${tableId}/devices`,
      config
    );

    return response.data;
  },

  async revokeDevice(deviceId) {
    const response = await api.patch(
      `/admin/devices/${deviceId}/revoke`
    );

    return response.data;
  },
};

export default adminDeviceService;