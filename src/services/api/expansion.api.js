import { apiClient } from '../client';

export const expansionApiService = {
  getClusters: (cityId) => apiClient.get('/expansion/clusters', { params: { city_id: cityId } }),
  updateStatus: (id, status, reason, serviceableKitchenId) =>
    apiClient.put(`/expansion/requests/${id}/status`, { status, reason, serviceableKitchenId }),
};

