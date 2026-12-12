
import api from "./api";

const get = async (url, config) =>
  (await api.get(url, config)).data;

const post = async (url, data) =>
  (await api.post(url, data)).data;

const put = async (url, data) =>
  (await api.put(url, data)).data;

const patch = async (url, params) =>
  (await api.patch(url, null, { params })).data;

// Products

const products = "/admin/products";

export const productService = {
  getAll: (config) => get(products, config),

  getById: (id) => get(`${products}/${id}`),

  create: (data) => post(products, data),

  update: (id, data) =>
    put(`${products}/${id}`, data),

  activate: (id) =>
    patch(`${products}/${id}/activate`),

  deactivate: (id) =>
    patch(`${products}/${id}/deactivate`),

  setAvailability: (id, available) =>
    patch(`${products}/${id}/availability`, {
      available,
    }),

  setFeatured: (id, featured) =>
    patch(`${products}/${id}/featured`, {
      featured,
    }),
};

// Product Sizes

const sizes = (productId) =>
  `${products}/${productId}/sizes`;

export const productSizeService = {
  getAll: (productId) =>
    get(sizes(productId)),

  create: (productId, data) =>
    post(sizes(productId), data),

  update: (productId, sizeId, data) =>
    put(`${sizes(productId)}/${sizeId}`, data),

  setDefault: (productId, sizeId) =>
    patch(`${sizes(productId)}/${sizeId}/default`),

  setAvailability: (productId, sizeId, available) =>
    patch(
      `${sizes(productId)}/${sizeId}/availability`,
      { available }
    ),
};

// Customization Groups

const groups = "/admin/customization-groups";

export const customizationGroupService = {
  getAll: (config) => get(groups, config),

  create: (data) => post(groups, data),

  update: (id, data) =>
    put(`${groups}/${id}`, data),

  activate: (id) =>
    patch(`${groups}/${id}/activate`),

  deactivate: (id) =>
    patch(`${groups}/${id}/deactivate`),
};

// Customization Options

const options = (groupId) =>
  `${groups}/${groupId}/options`;

export const customizationOptionService = {
  getAll: (groupId) => get(options(groupId)),

  create: (groupId, data) =>
    post(options(groupId), data),

  update: (groupId, optionId, data) =>
    put(`${options(groupId)}/${optionId}`, data),

  activate: (groupId, optionId) =>
    patch(`${options(groupId)}/${optionId}/activate`),

  deactivate: (groupId, optionId) =>
    patch(`${options(groupId)}/${optionId}/deactivate`),

  setAvailability: (groupId, optionId, available) =>
    patch(
      `${options(groupId)}/${optionId}/availability`,
      { available }
    ),

  setDefault: (groupId, optionId, defaultOption) =>
    patch(
      `${options(groupId)}/${optionId}/default`,
      { defaultOption }
    ),
};

// Product Customization Assignments

const assignments = (productId) =>
  `${products}/${productId}/customization-groups`;

export const productCustomizationService = {
  getAll: (productId) =>
    get(assignments(productId)),

  create: (productId, data) =>
    post(assignments(productId), data),

  update: (productId, assignmentId, data) =>
    put(
      `${assignments(productId)}/${assignmentId}`,
      data
    ),

  activate: (productId, assignmentId) =>
    patch(
      `${assignments(productId)}/${assignmentId}/activate`
    ),

  deactivate: (productId, assignmentId) =>
    patch(
      `${assignments(productId)}/${assignmentId}/deactivate`
    ),
};
