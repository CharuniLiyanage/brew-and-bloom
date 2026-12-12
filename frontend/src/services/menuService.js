
import axios from "axios";

const publicApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

export const menuService = {
  async getCategories(config = {}) {
    const response = await publicApi.get(
      "/menu/categories",
      config
    );

    return response.data;
  },

  async getCategoryBySlug(slug, config = {}) {
    const response = await publicApi.get(
      `/menu/categories/${encodeURIComponent(slug)}`,
      config
    );

    return response.data;
  },

  async getProducts(filters = {}, config = {}) {
    const params = {};

    if (filters.category) {
      params.category = filters.category;
    }

    if (filters.keyword?.trim()) {
      params.keyword = filters.keyword.trim();
    }

    if (filters.availableOnly !== undefined) {
      params.availableOnly = filters.availableOnly;
    }

    const response = await publicApi.get(
      "/menu/products",
      {
        ...config,
        params,
      }
    );

    return response.data;
  },

  async getFeaturedProducts(config = {}) {
    const response = await publicApi.get(
      "/menu/products/featured",
      config
    );

    return response.data;
  },

  async getCustomizableProducts(config = {}) {
    const response = await publicApi.get(
      "/menu/products/customizable",
      config
    );

    return response.data;
  },

  async getProductDetails(slug, config = {}) {
    const response = await publicApi.get(
      `/menu/products/${encodeURIComponent(slug)}`,
      config
    );

    return response.data;
  },
};

export default menuService;
