import { apiClient } from '../client';

export const dashboardApiService = {
  getMetrics: (cityId, period = 'Today') =>
    apiClient.get('/dashboard/metrics', { params: { city_id: cityId, period } }),
};

