import { apiClient } from '../client';

export const dashboardApiService = {
  getMetrics: (cityId) => apiClient.get('/dashboard/metrics', { params: { city_id: cityId } }),
};

