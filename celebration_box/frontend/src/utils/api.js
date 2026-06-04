import axios from 'axios';

// Create central Axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

// API Endpoints Grouping
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login-json', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  getAddresses: () => api.get('/auth/addresses'),
  createAddress: (data) => api.post('/auth/addresses', data),
  deleteAddress: (id) => api.delete(`/auth/addresses/${id}`),
};

export const productsApi = {
  list: (params) => api.get('/products', { params }),
  getDetails: (slug) => api.get(`/products/${slug}`),
  getCustomizerOptions: (category) => api.get('/products/customizer/options', { params: { category } }),
};

export const categoriesApi = {
  list: () => api.get('/categories'),
  get: (slug) => api.get(`/categories/${slug}`),
};

export const cartApi = {
  get: () => api.get('/cart'),
  add: (data) => api.post('/cart', data),
  update: (id, data) => api.put(`/cart/${id}`, data),
  delete: (id) => api.delete(`/cart/${id}`),
  clear: () => api.delete('/cart'),
};

export const ordersApi = {
  create: (data) => api.post('/orders', data),
  list: () => api.get('/orders'),
  get: (number) => api.get(`/orders/${number}`),
};

export const paymentsApi = {
  createSession: (orderId) => api.post('/payments/create-session', { order_id: orderId }),
  verify: (data) => api.post('/payments/verify', data),
};

export const reviewsApi = {
  create: (data) => api.post('/reviews', data),
  get: (productId) => api.get(`/reviews/${productId}`),
};

export const recommendationsApi = {
  get: (data) => api.post('/recommendations', data),
  smartConsult: (data) => api.post('/recommendations/smart', data),
};

export const festivalsApi = {
  listActive: () => api.get('/festivals/active'),
  getBySlug: (slug) => api.get(`/festivals/${slug}`),
};

export const couponsApi = {
  validate: (code, subtotal) => api.post('/coupons/validate', { code, subtotal }),
};

export const wishlistApi = {
  list: () => api.get('/wishlist'),
  add: (productId) => api.post(`/wishlist/${productId}`),
  remove: (productId) => api.delete(`/wishlist/${productId}`),
};

export const remindersApi = {
  list: () => api.get('/reminders'),
  create: (data) => api.post('/reminders', data),
  delete: (id) => api.delete(`/reminders/${id}`),
};

export const adminApi = {
  getAnalytics: () => api.get('/admin/analytics'),
  listCustomers: () => api.get('/admin/customers'),
  listOrders: () => api.get('/admin/orders'),
  updateOrderStatus: (id, data) => api.put(`/admin/orders/${id}`, data),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  // Products Management
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  
  // Categories Management
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
  
  // Coupons Management
  listCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data) => api.post('/admin/coupons', data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`),
  updateCouponStatus: (id, active) => api.put(`/admin/coupons/${id}?active=${active}`),
  
  // Customizer Options Management
  createCustomizerOption: (data) => api.post('/admin/customizer/options', data),
  deleteCustomizerOption: (id) => api.delete(`/admin/customizer/options/${id}`),

  listFestivals: () => api.get('/admin/festivals'),
  createFestival: (data) => api.post('/admin/festivals', data),
  updateFestival: (id, data) => api.put(`/admin/festivals/${id}`, data),
  deleteFestival: (id) => api.delete(`/admin/festivals/${id}`),
  revertOrderAction: (logId) => api.post(`/admin/orders/actions/${logId}/revert`),
};
