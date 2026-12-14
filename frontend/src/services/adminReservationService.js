import api from "./api";

const BASE_PATH = "/admin/reservations";

export const adminReservationService = {
  /* ========================================
     RESERVATION MANAGEMENT
  ======================================== */

  async getReservations({
    date,
    status,
    signal,
  } = {}) {
    const params = {};

    if (date) {
      params.date = date;
    }

    if (status && status !== "ALL") {
      params.status = status;
    }

    const response = await api.get(BASE_PATH, {
      params,
      signal,
    });

    return response.data;
  },

  async getReservationById(
    reservationId,
    config = {}
  ) {
    const response = await api.get(
      `${BASE_PATH}/${reservationId}`,
      config
    );

    return response.data;
  },

  /* ========================================
     RESERVATION STATISTICS
  ======================================== */

  async getSummary(date, config = {}) {
    const response = await api.get(
      `${BASE_PATH}/summary`,
      {
        ...config,
        params: date ? { date } : {},
      }
    );

    return response.data;
  },

  /* ========================================
     CONFIRM RESERVATION
  ======================================== */

  async confirmReservation(
    reservationId,
    payload = {}
  ) {
    const response = await api.patch(
      `${BASE_PATH}/${reservationId}/confirm`,
      payload
    );

    return response.data;
  },

  /* ========================================
     REJECT RESERVATION
  ======================================== */

  async rejectReservation(
    reservationId,
    payload = {}
  ) {
    const response = await api.patch(
      `${BASE_PATH}/${reservationId}/reject`,
      payload
    );

    return response.data;
  },

  /* ========================================
     CANCEL RESERVATION
  ======================================== */

  async cancelReservation(
    reservationId,
    payload = {}
  ) {
    const response = await api.patch(
      `${BASE_PATH}/${reservationId}/cancel`,
      payload
    );

    return response.data;
  },

  /* ========================================
     REASSIGN TABLE
  ======================================== */

  async reassignReservation(
    reservationId,
    payload
  ) {
    const response = await api.patch(
      `${BASE_PATH}/${reservationId}/reassign`,
      payload
    );

    return response.data;
  },

  /* ========================================
     RESERVATION SETTINGS
  ======================================== */

  async getSettings(config = {}) {
    const response = await api.get(
      `${BASE_PATH}/settings`,
      config
    );

    return response.data;
  },

  async updateSettings(payload) {
    const response = await api.put(
      `${BASE_PATH}/settings`,
      payload
    );

    return response.data;
  },
};

export default adminReservationService;