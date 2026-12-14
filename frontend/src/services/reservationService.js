import api from "./api";

const BASE_PATH = "/customer/reservations";

const reservationService = {

  getSettings: async (signal) => {
    const response = await api.get(
      `${BASE_PATH}/settings`,
      { signal }
    );

    return response.data;
  },

  getAvailability: async (date, guestCount, signal) => {
    const response = await api.get(
      `${BASE_PATH}/availability`,
      {
        params: {
          date,
          guestCount,
        },
        signal,
      }
    );

    return response.data;
  },

  createReservation: async (reservationData) => {
    const response = await api.post(
      BASE_PATH,
      reservationData
    );

    return response.data;
  },

  getMyReservations: async (signal) => {
    const response = await api.get(
      BASE_PATH,
      { signal }
    );

    return response.data;
  },

  getMyReservationById: async (reservationId, signal) => {
    const response = await api.get(
      `${BASE_PATH}/${reservationId}`,
      { signal }
    );

    return response.data;
  },

  cancelMyReservation: async (reservationId, reason = "") => {
    const response = await api.patch(
      `${BASE_PATH}/${reservationId}/cancel`,
      {
        reason: reason.trim() || null,
      }
    );

    return response.data;
  },
};

export default reservationService;