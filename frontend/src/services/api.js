import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('heritcraft_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

// Products
export const productAPI = {
  getAll: (params) => API.get('/products', { params }),
  getOne: (id) => API.get(`/products/${id}`),
  getFeatured: () => API.get('/products/featured'),
  getCategories: () => API.get('/products/categories/list'),
  getMyProducts: (params) => API.get('/products/seller/me', { params }),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`),
};

// Cart
export const cartAPI = {
  get: () => API.get('/cart'),
  add: (productId, quantity) => API.post('/cart', { productId, quantity }),
  update: (productId, quantity) => API.put(`/cart/${productId}`, { quantity }),
  remove: (productId) => API.delete(`/cart/${productId}`),
  clear: () => API.delete('/cart'),
};

// Orders
export const orderAPI = {
  create: (data) => API.post('/orders', data),
  getMy: (params) => API.get('/orders/my', { params }),
  getOne: (id) => API.get(`/orders/${id}`),
  getSellerOrders: (params) => API.get('/orders/seller/me', { params }),
  getAll: (params) => API.get('/orders', { params }),
  updateStatus: (id, status) => API.put(`/orders/${id}/status`, { status }),
};

// Reviews
export const reviewAPI = {
  getForProduct: (productId, params) => API.get(`/reviews/product/${productId}`, { params }),
  create: (productId, data) => API.post(`/reviews/product/${productId}`, data),
  delete: (id) => API.delete(`/reviews/${id}`),
  getAll: (params) => API.get('/reviews/all', { params }),
  moderate: (id, isApproved) => API.put(`/reviews/${id}/moderate`, { isApproved }),
};

// Admin
export const adminAPI = {
  getStats: () => API.get('/admin/stats'),
  getUsers: (params) => API.get('/admin/users', { params }),
  updateUser: (id, data) => API.put(`/admin/users/${id}`, data),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  getPendingSellers: () => API.get('/admin/sellers/pending'),
  approveSeller: (id) => API.put(`/admin/sellers/${id}/approve`),
  getLogs: (params) => API.get('/admin/logs', { params }),
};

// Reports
export const reportAPI = {
  sellerStats: () => API.get('/reports/seller/stats'),
  sellerSales: (params) => API.get('/reports/seller/sales', { params }),
  sellerProducts: () => API.get('/reports/seller/products'),
  sellerInventory: () => API.get('/reports/seller/inventory'),
  adminSales: (params) => API.get('/reports/admin/sales', { params }),
  adminSellers: () => API.get('/reports/admin/sellers'),
  adminProducts: (params) => API.get('/reports/admin/products', { params }),
  adminReviews: () => API.get('/reports/admin/reviews'),
};

export default API;
