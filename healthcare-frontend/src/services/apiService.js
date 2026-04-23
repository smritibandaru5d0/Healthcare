import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login/', { email, password });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Login failed' };
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post('/auth/register/', userData);
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Registration failed' };
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },
};

export const reportService = {
  getReports: async () => {
    try {
      const response = await api.get('/reports/');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch reports' };
    }
  },

  uploadReport: async (formData) => {
    try {
      const response = await api.post('/reports/upload/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to upload report' };
    }
  },

  deleteReport: async (reportId) => {
    try {
      const response = await api.delete(`/reports/${reportId}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to delete report' };
    }
  },
};

export const chatService = {
  getSessions: async () => {
    try {
      const response = await api.get('/chat/sessions/');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch chat sessions' };
    }
  },

  createSession: async () => {
    try {
      const response = await api.post('/chat/sessions/create/');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to create chat session' };
    }
  },

  getMessages: async (sessionId) => {
    try {
      const response = await api.get(`/chat/sessions/${sessionId}/messages/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch messages' };
    }
  },

  sendMessage: async (sessionId, message) => {
    try {
      const response = await api.post(`/chat/sessions/${sessionId}/send/`, {
        message,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to send message' };
    }
  },
};

export default api;
