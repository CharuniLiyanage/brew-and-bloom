
import api from "./api";

/* ========================================
   UPDATE CUSTOMER PROFILE
======================================== */

const updateProfile = async (profileData) => {
  const response = await api.put("/users/me", {
    firstName: profileData.firstName,
    lastName: profileData.lastName,
    phoneNumber: profileData.phoneNumber,
  });

  return response.data;
};

/* ========================================
   USER SERVICE
======================================== */

const userService = {
  updateProfile,
};

export default userService;
