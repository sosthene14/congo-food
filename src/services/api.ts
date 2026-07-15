import axios from 'axios';
import useAuthStore from '../store/authStore';

export const API_URL = 'http://localhost:3000/api';

// Instance principale d'axios
const api = axios.create({
  baseURL: API_URL,
});

// Instance séparée pour le refresh token (sans intercepteurs)
const refreshTokenApi = axios.create({
  baseURL: API_URL,
});

// Variable pour suivre si un refresh est en cours
let isRefreshing = false;
// File d'attente des requêtes en attente de refresh
interface FailedQueueItem {
  resolve: (value?: string | PromiseLike<string | null> | null) => void;
  reject: (reason?: any) => void;
}

let failedQueue: FailedQueueItem[] = [];

// Fonction pour traiter la file d'attente
interface ProcessQueueError {
  message?: string;
  [key: string]: any;
}

const processQueue = (
  error: ProcessQueueError | null,
  token: string | null = null
): void => {
  failedQueue.forEach((prom: FailedQueueItem) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Add token to requests
api.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  
  // Ne pas définir Content-Type pour FormData
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  
  // Prevent caching
  config.headers['Cache-Control'] = 'no-store';
  
  return config;
});

// Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Skip token refresh for /auth/login
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url.includes('/auth/login')
    ) {
      return Promise.reject(error);
    }
    
    originalRequest._retry = true;
    
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch(err => {
          return Promise.reject(err);
        });
    }
    
    isRefreshing = true;
    
    try {
      const refreshToken = useAuthStore.getState().refreshToken;
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response = await refreshTokenApi.post('/auth/refresh-token', { refreshToken });
      const { accessToken, refreshToken: newRefreshToken } = response.data;
      
      useAuthStore.getState().updateTokens(accessToken, newRefreshToken);
      
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      processQueue(null, accessToken);
      
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      useAuthStore.getState().logout();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;