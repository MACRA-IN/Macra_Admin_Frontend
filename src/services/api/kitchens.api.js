import { apiClient } from '../client';

export const kitchensApiService = {
  getKitchens: (cityId) => apiClient.get('/kitchens', { params: { city_id: cityId } }),
  getKitchenById: (kitchenId) => apiClient.get(`/kitchens/${kitchenId}`),
  updateKitchenStatus: (kitchenId, status, reason) =>
    apiClient.put(`/kitchens/${kitchenId}/status`, { status, reason }),
};

