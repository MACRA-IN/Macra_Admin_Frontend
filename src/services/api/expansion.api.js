import { apiClient } from '../client';

export const expansionApiService = {
  getClusters: (cityId) => apiClient.get('/expansion/clusters', { params: { city_id: cityId } }),
  // Individual customer requests (phone masked by the server). Filters: areaId, pincode, city, from, to, limit.
  listRequests: (params = {}) => apiClient.get('/expansion/requests', { params }),
  updateStatus: (id, status, reason, serviceableKitchenId) =>
    apiClient.put(`/expansion/requests/${id}/status`, { status, reason, serviceableKitchenId }),
};

