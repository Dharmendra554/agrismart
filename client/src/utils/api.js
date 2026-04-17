import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('agrismart_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — clear token and redirect to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('agrismart_token');
      localStorage.removeItem('agrismart_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/update-profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
};

// ─── Crops ────────────────────────────────────────────────
export const cropAPI = {
  getAll: (params) => API.get('/crops', { params }),
  getOne: (id) => API.get(`/crops/${id}`),
  getStats: () => API.get('/crops/stats'),
  create: (data) => API.post('/crops', data),
  update: (id, data) => API.put(`/crops/${id}`, data),
  delete: (id) => API.delete(`/crops/${id}`),
};

// ─── Activities ───────────────────────────────────────────
export const activityAPI = {
  getAll: (params) => API.get('/activities', { params }),
  getOne: (id) => API.get(`/activities/${id}`),
  create: (data) => API.post('/activities', data),
  update: (id, data) => API.put(`/activities/${id}`, data),
  delete: (id) => API.delete(`/activities/${id}`),
};

// ─── Resources ────────────────────────────────────────────
export const resourceAPI = {
  getAll: (params) => API.get('/resources', { params }),
  getSummary: () => API.get('/resources/summary'),
  create: (data) => API.post('/resources', data),
  update: (id, data) => API.put(`/resources/${id}`, data),
  delete: (id) => API.delete(`/resources/${id}`),
};

// ─── Irrigation ───────────────────────────────────────────
export const irrigationAPI = {
  getAll: (params) => API.get('/irrigation', { params }),
  create: (data) => API.post('/irrigation', data),
  update: (id, data) => API.put(`/irrigation/${id}`, data),
  delete: (id) => API.delete(`/irrigation/${id}`),
};

// ─── Weather ──────────────────────────────────────────────
export const weatherAPI = {
  get: (params) => API.get('/weather', { params }),
};

export default API;
