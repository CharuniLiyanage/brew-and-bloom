import api from "./api";

export const adminTableService = {
  async getTables(config = {}) {
    const response = await api.get("/admin/tables", config);
    return response.data;
  },

  async getActiveTables(config = {}) {
    const response = await api.get("/admin/tables/active", config);
    return response.data;
  },

  async getInactiveTables(config = {}) {
    const response = await api.get("/admin/tables/inactive", config);
    return response.data;
  },

  async getTableById(tableId, config = {}) {
    const response = await api.get(
      `/admin/tables/${tableId}`,
      config
    );

    return response.data;
  },

  async createTable(payload) {
    const response = await api.post("/admin/tables", payload);
    return response.data;
  },

  async updateTable(tableId, payload) {
    const response = await api.put(
      `/admin/tables/${tableId}`,
      payload
    );

    return response.data;
  },

  async activateTable(tableId) {
    const response = await api.patch(
      `/admin/tables/${tableId}/activate`
    );

    return response.data;
  },

  async deactivateTable(tableId) {
    const response = await api.patch(
      `/admin/tables/${tableId}/deactivate`
    );

    return response.data;
  },

  async setMaintenance(tableId, maintenance) {
    const response = await api.patch(
      `/admin/tables/${tableId}/maintenance`,
      null,
      {
        params: { maintenance },
      }
    );

    return response.data;
  },
};

export default adminTableService;