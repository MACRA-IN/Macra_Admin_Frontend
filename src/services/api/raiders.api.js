import { apiClient } from '../client';

export const raidersApiService = {
  getRaiders: (cityId) => apiClient.get('/raiders', { params: { city_id: cityId } }),
  getRaiderById: (raiderId) => apiClient.get(`/raiders/${raiderId}`),
  getAssignmentSuggestions: (orderId) => apiClient.post('/raiders/suggest-assignment', { orderId }),
};

