import api from "./api";

export const adminSessionService = {
  async getAllSessions(config = {}) {
    const response = await api.get(
      "/admin/table-sessions",
      config
    );

    return response.data;
  },

  async getOpenSessions(config = {}) {
    const response = await api.get(
      "/admin/table-sessions/open",
      config
    );

    return response.data;
  },

  async getSessionById(sessionId, config = {}) {
    const response = await api.get(
      `/admin/table-sessions/${sessionId}`,
      config
    );

    return response.data;
  },
};

export default adminSessionService;