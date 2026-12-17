
import api from "./api";
import useAuthStore from "../store/authStore";

let initialized = false;

const PUBLIC_AUTH_ENDPOINTS = [
  "/auth/login",
  "/auth/register",
  "/auth/google",
];

export const setupApiInterceptors = () => {
  if (initialized) return;

  initialized = true;

  // Request interceptor

  api.interceptors.request.use(
    (config) => {
      const { accessToken, expiresAt, logout } =
        useAuthStore.getState();

      const isPublicAuthEndpoint =
        PUBLIC_AUTH_ENDPOINTS.includes(config.url);

      if (isPublicAuthEndpoint) {
        return config;
      }

      if (accessToken) {
        if (!expiresAt || Date.now() >= expiresAt) {
          logout();

          return Promise.reject(
            new Error("Your session has expired. Please sign in again.")
          );
        }

        config.headers.Authorization =
          `Bearer ${accessToken}`;
      }

      return config;
    },

    (error) => Promise.reject(error)
  );

  // Response interceptor

  api.interceptors.response.use(
    (response) => response,

    (error) => {
      const status = error.response?.status;
      const requestUrl = error.config?.url;

      const isPublicAuthEndpoint =
        PUBLIC_AUTH_ENDPOINTS.includes(requestUrl);

      const { accessToken, logout } =
        useAuthStore.getState();

      const requestAuthorization =
        error.config?.headers?.Authorization;

      if (
        status === 401 &&
        !isPublicAuthEndpoint &&
        accessToken &&
        requestAuthorization === `Bearer ${accessToken}`
      ) {
        logout();
      }

      return Promise.reject(error);
    }
  );
};
