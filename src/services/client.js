import axios from 'axios';
import { tokenStorage } from '../auth/tokenStorage';
import { API_BASE_URL, AUTH_BASE_URL } from '../config/api';

const baseURL = API_BASE_URL;

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Needed for httpOnly refresh cookies
});

// Request Interceptor: Attach in-memory access token & trace ID
apiClient.interceptors.request.use(
  (config) => {
    const method = String(config.method || 'GET').toUpperCase();
    // Hard-block order/stock/refund/COD mutations while offline (no offline queue)
    if (
      method !== 'GET' &&
      method !== 'HEAD' &&
      typeof navigator !== 'undefined' &&
      navigator.onLine === false
    ) {
      const err = new Error('You are offline. Reconnect to perform this action.');
      err.code = 'OFFLINE';
      return Promise.reject(err);
    }
    const token = tokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Generate correlation ID
    config.headers['X-Request-Id'] = `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshInFlight = null;

export async function refreshAccessToken() {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) throw new Error('No active session');
    const refreshResponse = await axios.post(
      `${AUTH_BASE_URL}/token/refresh`,
      { refreshToken },
      { withCredentials: true }
    );
    const newToken = refreshResponse.data?.data?.accessToken;
    if (!newToken) throw new Error('Failed to refresh access token');
    tokenStorage.setAccessToken(newToken);
    if (refreshResponse.data?.data?.refreshToken) {
      tokenStorage.setRefreshToken(refreshResponse.data.data.refreshToken);
    }
    return newToken;
  })().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

// Response Interceptor: Normalize errors & handle 401 token refresh
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Handle token expiration & silent refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const newToken = await refreshAccessToken();
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshErr) {
        tokenStorage.clearAccessToken();
        if (typeof window !== 'undefined') {
          window.location.href = '/login?expired=1';
        }
        return Promise.reject(refreshErr);
      }
    }

    // Standardize error envelope
    const normalizedError = {
      code: error.response?.data?.error?.code || 'NETWORK_ERROR',
      message: error.response?.data?.error?.message || error.message || 'An unexpected error occurred.',
      status: error.response?.status || 500,
      details: error.response?.data?.error?.details || null,
      requestId: error.config?.headers?.['X-Request-Id'],
    };

    return Promise.reject(normalizedError);
  }
);

