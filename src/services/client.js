import axios from 'axios';
import { tokenStorage } from '../auth/tokenStorage';

const baseURL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/admin';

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

// Response Interceptor: Normalize errors & handle 401 token refresh
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Handle token expiration & silent refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshResponse = await axios.post(
          `${baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = refreshResponse.data?.data?.accessToken;
        if (newToken) {
          tokenStorage.setAccessToken(newToken);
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

