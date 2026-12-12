
import api from "./api";

export const imageService = {
  async upload(file, type) {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("type", type);

    const response = await api.post(
      "/admin/images/upload",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 60000,
      }
    );

    return response.data;
  },
};

export default imageService;
