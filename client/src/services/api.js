import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include JWT token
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

export const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export const bridgeService = {
  getAll: () => api.get('/bridges'),
  getById: (id) => api.get(`/bridges/${id}`),
  create: (data) => api.post('/bridges', data),
};

export const sensorService = {
  getLatest: (bridgeId) => api.get(`/sensor-data/${bridgeId}`),
  getHistory: (bridgeId, limit = 50) => api.get(`/sensor-data/${bridgeId}/history?limit=${limit}`),
};

export const alertService = {
  getAll: (filters) => api.get('/alerts', { params: filters }),
  resolve: (id) => api.patch(`/alerts/${id}/resolve`),
};

export const aiService = {
  predict: (bridgeId) => api.post(`/ai/predict/${bridgeId}`),
};

export default api;
