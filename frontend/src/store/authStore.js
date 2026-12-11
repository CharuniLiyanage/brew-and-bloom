
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import authService from "../services/authService";
import userService from "../services/userService";

const getErrorMessage = (error, fallback) => {
  return error.response?.data?.message || fallback;
};

const useAuthStore = create(
  persist(
    (set, get) => ({
      /* ========================================
         AUTHENTICATION STATE
      ======================================== */

      user: null,
      accessToken: null,
      expiresAt: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      /* ========================================
         PROFILE UPDATE STATE
      ======================================== */

      isUpdatingProfile: false,
      profileError: null,

      /* ========================================
         REGISTER CUSTOMER
      ======================================== */

      register: async (userData) => {
        set({
          isLoading: true,
          error: null,
        });

        try {
          const response = await authService.register(userData);

          set({ isLoading: false });

          return response;
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(
              error,
              "Registration failed. Please try again."
            ),
          });

          throw error;
        }
      },

      /* ========================================
         EMAIL AND PASSWORD LOGIN
      ======================================== */

      login: async (credentials) => {
        set({
          isLoading: true,
          error: null,
        });

        try {
          const response = await authService.login(credentials);

          get().setAuthentication(response);

          return response;
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(
              error,
              "Login failed. Please try again."
            ),
          });

          throw error;
        }
      },

      /* ========================================
         GOOGLE AUTHENTICATION
      ======================================== */

      googleLogin: async (idToken) => {
        set({
          isLoading: true,
          error: null,
        });

        try {
          const response = await authService.googleLogin(idToken);

          get().setAuthentication(response);

          return response;
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(
              error,
              "Google sign-in failed. Please try again."
            ),
          });

          throw error;
        }
      },

      /* ========================================
         SAVE AUTHENTICATED USER AND JWT
      ======================================== */

      setAuthentication: (response) => {
        set({
          user: response.user,
          accessToken: response.accessToken,
          expiresAt: Date.now() + response.expiresIn * 1000,
          isAuthenticated: true,
          isLoading: false,
          error: null,
          isUpdatingProfile: false,
          profileError: null,
        });
      },

      /* ========================================
         VALIDATE CURRENT SESSION
      ======================================== */

      checkAuth: async () => {
        const { accessToken, expiresAt } = get();

        if (
          !accessToken ||
          !expiresAt ||
          Date.now() >= expiresAt
        ) {
          get().logout();
          return false;
        }

        set({
          isLoading: true,
          error: null,
        });

        try {
          const user = await authService.getCurrentUser(accessToken);

          if (get().accessToken !== accessToken) {
            return false;
          }

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });

          return true;
        } catch (error) {
          if (get().accessToken !== accessToken) {
            return false;
          }

          get().logout();

          return false;
        }
      },

      /* ========================================
         UPDATE CUSTOMER PROFILE
      ======================================== */

      updateProfile: async (profileData) => {
        const {
          user,
          accessToken,
          expiresAt,
          isAuthenticated,
          isUpdatingProfile,
        } = get();

        // Prevent duplicate profile update requests

        if (isUpdatingProfile) {
          throw new Error(
            "A profile update is already in progress."
          );
        }

        // Validate authentication session

        if (
          !isAuthenticated ||
          !user ||
          !accessToken ||
          !expiresAt ||
          Date.now() >= expiresAt
        ) {
          get().logout();

          throw new Error(
            "Your session has expired. Please sign in again."
          );
        }

        // Only customers can use this functionality

        if (user.role !== "CUSTOMER") {
          throw new Error(
            "Only customers can update their profile."
          );
        }

        const currentUserId = user.id;

        const isSameSession = () => {
          const currentState = get();

          return (
            currentState.isAuthenticated &&
            currentState.accessToken === accessToken &&
            currentState.user?.id === currentUserId
          );
        };

        set({
          isUpdatingProfile: true,
          profileError: null,
        });

        try {
          const updatedUser = await userService.updateProfile({
            firstName: profileData.firstName.trim(),
            lastName: profileData.lastName.trim(),
            phoneNumber:
              profileData.phoneNumber?.trim() || null,
          });

          // Ignore responses belonging to an old session

          if (!isSameSession()) {
            throw new Error(
              "Your authentication session has changed."
            );
          }

          // Check session expiration again

          if (
            !get().expiresAt ||
            Date.now() >= get().expiresAt
          ) {
            get().logout();

            throw new Error(
              "Your session has expired. Please sign in again."
            );
          }

          // Verify that the response belongs to the current user

          if (updatedUser?.id !== currentUserId) {
            throw new Error(
              "Invalid profile update response."
            );
          }

          // Update global authenticated user state

          set({
            user: updatedUser,
            isUpdatingProfile: false,
            profileError: null,
          });

          return updatedUser;
        } catch (error) {
          // Do not modify a different or logged-out session

          if (isSameSession()) {
            set({
              isUpdatingProfile: false,
              profileError: getErrorMessage(
                error,
                "Profile update failed. Please try again."
              ),
            });
          }

          throw error;
        }
      },

      /* ========================================
         LOGOUT
      ======================================== */

      logout: () => {
        set({
          user: null,
          accessToken: null,
          expiresAt: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          isUpdatingProfile: false,
          profileError: null,
        });
      },

      /* ========================================
         CLEAR AUTHENTICATION ERROR
      ======================================== */

      clearError: () => {
        set({ error: null });
      },

      /* ========================================
         CLEAR PROFILE ERROR
      ======================================== */

      clearProfileError: () => {
        set({ profileError: null });
      },
    }),

    /* ========================================
       SESSION STORAGE CONFIGURATION
    ======================================== */

    {
      name: "brew-and-bloom-auth",

      storage: createJSONStorage(() => sessionStorage),

      partialize: (state) => ({
        accessToken: state.accessToken,
        expiresAt: state.expiresAt,
      }),
    }
  )
);

export default useAuthStore;
