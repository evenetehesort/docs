import axios from 'axios';

// Create an axios instance
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the token in all requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['x-auth-token'] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token expiration
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token might be expired, redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => API.post('/auth/login', credentials),
  register: (userData) => API.post('/auth/register', userData),
  getMe: () => API.get('/auth/me'),
  updateProfile: (profileData) => API.put('/auth/profile', profileData),
};

// Groups API
export const groupsAPI = {
  getAll: (params) => API.get('/groups', { params }),
  getById: (id) => API.get(`/groups/${id}`),
  create: (groupData) => API.post('/groups', groupData),
  update: (id, groupData) => API.put(`/groups/${id}`, groupData),
  delete: (id) => API.delete(`/groups/${id}`),
  getStats: (id) => API.get(`/groups/${id}/stats`),
};

// Members API
export const membersAPI = {
  getAll: (params) => API.get('/members', { params }),
  getById: (id) => API.get(`/members/${id}`),
  create: (memberData) => API.post('/members', memberData),
  update: (id, memberData) => API.put(`/members/${id}`, memberData),
  delete: (id) => API.delete(`/members/${id}`),
  getByGroup: (groupId) => API.get(`/groups/${groupId}/members`),
};

// Transactions API
export const transactionsAPI = {
  getAll: (params) => API.get('/transactions', { params }),
  getById: (id) => API.get(`/transactions/${id}`),
  create: (transactionData) => API.post('/transactions', transactionData),
  update: (id, transactionData) => API.put(`/transactions/${id}`, transactionData),
  delete: (id) => API.delete(`/transactions/${id}`),
};

// Reports API
export const reportsAPI = {
  getDashboardStats: () => API.get('/reports/dashboard'),
  getGroupReport: (groupId, params) => API.get(`/reports/groups/${groupId}`, { params }),
  getMemberReport: (memberId, params) => API.get(`/reports/members/${memberId}`, { params }),
  getTransactionReport: (params) => API.get('/reports/transactions', { params }),
};

export default API;