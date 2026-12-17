
import api from "./api";

const CATEGORY_URL = "/admin/categories";
const PRODUCT_URL = "/admin/products";
const GROUP_URL = "/admin/customization-groups";

// ==================================================
// CATEGORY MANAGEMENT
// ==================================================

export const categoryService = {
  getAll: async (config = {}) => {
    const response = await api.get(CATEGORY_URL, config);
    return response.data;
  },

  getActive: async () => {
    const response = await api.get(`${CATEGORY_URL}/active`);
    return response.data;
  },

  getInactive: async () => {
    const response = await api.get(`${CATEGORY_URL}/inactive`);
    return response.data;
  },

  getById: async (categoryId) => {
    const response = await api.get(
      `${CATEGORY_URL}/${categoryId}`
    );
    return response.data;
  },

  create: async (data) => {
    const response = await api.post(CATEGORY_URL, data);
    return response.data;
  },

  update: async (categoryId, data) => {
    const response = await api.put(
      `${CATEGORY_URL}/${categoryId}`,
      data
    );
    return response.data;
  },

  activate: async (categoryId) => {
    const response = await api.patch(
      `${CATEGORY_URL}/${categoryId}/activate`
    );
    return response.data;
  },

  deactivate: async (categoryId) => {
    const response = await api.patch(
      `${CATEGORY_URL}/${categoryId}/deactivate`
    );
    return response.data;
  },
};

// ==================================================
// PRODUCT MANAGEMENT
// ==================================================

export const productService = {
  getAll: async (categoryId = null, config = {}) => {
    const response = await api.get(PRODUCT_URL, {
      ...config,
      params: {
        ...config.params,
        ...(categoryId ? { categoryId } : {}),
      },
    });

    return response.data;
  },

  getById: async (productId) => {
    const response = await api.get(
      `${PRODUCT_URL}/${productId}`
    );
    return response.data;
  },

  create: async (data) => {
    const response = await api.post(PRODUCT_URL, data);
    return response.data;
  },

  update: async (productId, data) => {
    const response = await api.put(
      `${PRODUCT_URL}/${productId}`,
      data
    );
    return response.data;
  },

  activate: async (productId) => {
    const response = await api.patch(
      `${PRODUCT_URL}/${productId}/activate`
    );
    return response.data;
  },

  deactivate: async (productId) => {
    const response = await api.patch(
      `${PRODUCT_URL}/${productId}/deactivate`
    );
    return response.data;
  },

  updateAvailability: async (productId, available) => {
    const response = await api.patch(
      `${PRODUCT_URL}/${productId}/availability`,
      null,
      {
        params: { available },
      }
    );

    return response.data;
  },

  updateFeaturedStatus: async (productId, featured) => {
    const response = await api.patch(
      `${PRODUCT_URL}/${productId}/featured`,
      null,
      {
        params: { featured },
      }
    );

    return response.data;
  },
};

// ==================================================
// PRODUCT SIZE MANAGEMENT
// ==================================================

const getSizeUrl = (productId) =>
  `${PRODUCT_URL}/${productId}/sizes`;

export const productSizeService = {
  getAll: async (productId) => {
    const response = await api.get(
      getSizeUrl(productId)
    );
    return response.data;
  },

  getById: async (productId, sizeId) => {
    const response = await api.get(
      `${getSizeUrl(productId)}/${sizeId}`
    );
    return response.data;
  },

  create: async (productId, data) => {
    const response = await api.post(
      getSizeUrl(productId),
      data
    );
    return response.data;
  },

  update: async (productId, sizeId, data) => {
    const response = await api.put(
      `${getSizeUrl(productId)}/${sizeId}`,
      data
    );
    return response.data;
  },

  setDefault: async (productId, sizeId) => {
    const response = await api.patch(
      `${getSizeUrl(productId)}/${sizeId}/default`
    );
    return response.data;
  },

  updateAvailability: async (
    productId,
    sizeId,
    available
  ) => {
    const response = await api.patch(
      `${getSizeUrl(productId)}/${sizeId}/availability`,
      null,
      {
        params: { available },
      }
    );

    return response.data;
  },
};

// ==================================================
// CUSTOMIZATION GROUP MANAGEMENT
// ==================================================

export const customizationGroupService = {
  getAll: async (config = {}) => {
    const response = await api.get(GROUP_URL, config);
    return response.data;
  },

  getActive: async () => {
    const response = await api.get(`${GROUP_URL}/active`);
    return response.data;
  },

  getInactive: async () => {
    const response = await api.get(`${GROUP_URL}/inactive`);
    return response.data;
  },

  getById: async (groupId) => {
    const response = await api.get(
      `${GROUP_URL}/${groupId}`
    );
    return response.data;
  },

  create: async (data) => {
    const response = await api.post(GROUP_URL, data);
    return response.data;
  },

  update: async (groupId, data) => {
    const response = await api.put(
      `${GROUP_URL}/${groupId}`,
      data
    );
    return response.data;
  },

  activate: async (groupId) => {
    const response = await api.patch(
      `${GROUP_URL}/${groupId}/activate`
    );
    return response.data;
  },

  deactivate: async (groupId) => {
    const response = await api.patch(
      `${GROUP_URL}/${groupId}/deactivate`
    );
    return response.data;
  },
};

// ==================================================
// CUSTOMIZATION OPTION MANAGEMENT
// ==================================================

const getOptionUrl = (groupId) =>
  `${GROUP_URL}/${groupId}/options`;

export const customizationOptionService = {
  getAll: async (groupId) => {
    const response = await api.get(
      getOptionUrl(groupId)
    );
    return response.data;
  },

  getById: async (groupId, optionId) => {
    const response = await api.get(
      `${getOptionUrl(groupId)}/${optionId}`
    );
    return response.data;
  },

  create: async (groupId, data) => {
    const response = await api.post(
      getOptionUrl(groupId),
      data
    );
    return response.data;
  },

  update: async (groupId, optionId, data) => {
    const response = await api.put(
      `${getOptionUrl(groupId)}/${optionId}`,
      data
    );
    return response.data;
  },

  activate: async (groupId, optionId) => {
    const response = await api.patch(
      `${getOptionUrl(groupId)}/${optionId}/activate`
    );
    return response.data;
  },

  deactivate: async (groupId, optionId) => {
    const response = await api.patch(
      `${getOptionUrl(groupId)}/${optionId}/deactivate`
    );
    return response.data;
  },

  updateAvailability: async (
    groupId,
    optionId,
    available
  ) => {
    const response = await api.patch(
      `${getOptionUrl(groupId)}/${optionId}/availability`,
      null,
      {
        params: { available },
      }
    );

    return response.data;
  },

  updateDefaultStatus: async (
    groupId,
    optionId,
    defaultOption
  ) => {
    const response = await api.patch(
      `${getOptionUrl(groupId)}/${optionId}/default`,
      null,
      {
        params: { defaultOption },
      }
    );

    return response.data;
  },
};

// ==================================================
// PRODUCT CUSTOMIZATION ASSIGNMENTS
// ==================================================

const getAssignmentUrl = (productId) =>
  `${PRODUCT_URL}/${productId}/customization-groups`;

export const productCustomizationService = {
  getAll: async (productId) => {
    const response = await api.get(
      getAssignmentUrl(productId)
    );
    return response.data;
  },

  getById: async (productId, assignmentId) => {
    const response = await api.get(
      `${getAssignmentUrl(productId)}/${assignmentId}`
    );
    return response.data;
  },

  assign: async (productId, data) => {
    const response = await api.post(
      getAssignmentUrl(productId),
      data
    );
    return response.data;
  },

  update: async (productId, assignmentId, data) => {
    const response = await api.put(
      `${getAssignmentUrl(productId)}/${assignmentId}`,
      data
    );
    return response.data;
  },

  activate: async (productId, assignmentId) => {
    const response = await api.patch(
      `${getAssignmentUrl(productId)}/${assignmentId}/activate`
    );
    return response.data;
  },

  deactivate: async (productId, assignmentId) => {
    const response = await api.patch(
      `${getAssignmentUrl(productId)}/${assignmentId}/deactivate`
    );
    return response.data;
  },
};

// ==================================================
// DASHBOARD DATA
// ==================================================

export const dashboardService = {
  getOverview: async (config = {}) => {
    const [
      categories,
      products,
      customizationGroups,
      customizableProducts,
    ] = await Promise.all([
      categoryService.getAll(config),
      productService.getAll(null, config),
      customizationGroupService.getAll(config),
      api
        .get("/menu/products/customizable", config)
        .then((response) => response.data),
    ]);

    const datasets = [
      categories,
      products,
      customizationGroups,
      customizableProducts,
    ];

    if (!datasets.every(Array.isArray)) {
      throw new Error(
        "Unexpected dashboard response format."
      );
    }

    return {
      categories,
      products,
      customizationGroups,
      customizableProducts,
    };
  },
};

// ==================================================
// CENTRALIZED SERVICE EXPORT
// ==================================================

const adminMenuService = {
  categories: categoryService,
  products: productService,
  sizes: productSizeService,
  customizationGroups: customizationGroupService,
  customizationOptions: customizationOptionService,
  productCustomization: productCustomizationService,
  dashboard: dashboardService,
};

export default adminMenuService;
