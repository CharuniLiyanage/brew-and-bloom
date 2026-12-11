

import api from "./api";

// Email and password registration
const register = async (userData) => {
  const response = await api.post("/auth/register", userData);

  return response.data;
};

// Email and password login
const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  return response.data;
};

// Google login and registration
const googleLogin = async (idToken) => {
  const response = await api.post("/auth/google", {
    idToken,
  });

  return response.data;
};

// Get current authenticated user
const getCurrentUser = async (accessToken) => {
  const response = await api.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
};

const authService = {
  register,
  login,
  googleLogin,
  getCurrentUser,
};

export default authService;
