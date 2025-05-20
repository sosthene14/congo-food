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
  
  return config;
});

// Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Si ce n'est pas une erreur 401 ou si c'est déjà une tentative de refresh qui a échoué
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }
    
    // Si c'est une erreur 401 et que ce n'est pas un retry
    originalRequest._retry = true;
    
    // Si un refresh est déjà en cours, on met en file d'attente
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
      
      // Utiliser l'instance sans intercepteurs pour éviter la boucle
      const response = await refreshTokenApi.post('/auth/refresh-token', { refreshToken });
      const { accessToken, refreshToken: newRefreshToken } = response.data;
      
      // Mettre à jour les tokens dans le store
      useAuthStore.getState().updateTokens(accessToken, newRefreshToken);
      
      // Mettre à jour le token dans la requête originale
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      
      // Traiter la file d'attente avec le nouveau token
      processQueue(null, accessToken);
      
      return api(originalRequest);
    } catch (refreshError) {
      // En cas d'échec du refresh, déconnecter l'utilisateur
      processQueue(refreshError, null);
      useAuthStore.getState().logout();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
