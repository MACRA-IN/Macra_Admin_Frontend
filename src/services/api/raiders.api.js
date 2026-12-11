import { apiClient } from '../client';

export const raidersApiService = {
  getRaiders: (cityId) => apiClient.get('/raiders', { params: { city_id: cityId } }),
  getRaiderById: (raiderId) => apiClient.get(`/raiders/${raiderId}`),
  createRaider: (data) => apiClient.post('/raiders', data),
  updateRaider: (raiderId, data) => apiClient.patch(`/raiders/${raiderId}`, data),
  updateRaiderStatus: (raiderId, employmentStatus, reason) =>
    apiClient.patch(`/raiders/${raiderId}/status`, { employmentStatus, reason }),
  getAssignmentSuggestions: (orderId) => apiClient.post('/raiders/suggest-assignment', { orderId }),
};

