import axios from 'axios';
import { clearAuthState, getAuthToken } from '../utils/storage';

const rawEnvUrl = (import.meta.env.VITE_API_URL || '').trim().split(/\s+/)[0];

export const API_BASE_URL =
  rawEnvUrl ||
  (typeof window !== 'undefined' && window.location.port === '3000'
    ? ''
    : import.meta.env.PROD
    ? 'https://split-bro-deploy.onrender.com'
    : 'http://localhost:3000');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT Bearer token automatically
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: normalize backend errors and handle expired sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthRequest =
      requestUrl.includes('/api/auth/login') ||
      requestUrl.includes('/api/auth/register');

    if (status === 401 && !isAuthRequest) {
      clearAuthState();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }

    const message =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? "Cannot connect to backend server. Make sure the Express API is running ('npm start')."
        : error.message) ||
      'An unexpected error occurred';

    const enhancedError = new Error(message);
    enhancedError.status = status;
    enhancedError.data = error.response?.data;
    return Promise.reject(enhancedError);
  }
);

export default api;
