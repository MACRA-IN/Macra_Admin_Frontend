import { apiClient } from '../client';

export const kitchensApiService = {
  getKitchens: (cityId) => apiClient.get('/kitchens', { params: { city_id: cityId } }),
  getKitchenById: (kitchenId) => apiClient.get(`/kitchens/${kitchenId}`),
  updateKitchenStatus: (kitchenId, status, reason) =>
    apiClient.put(`/kitchens/${kitchenId}/status`, { status, reason }),
  updateKitchenHours: (kitchenId, { operatingStartMinute, operatingEndMinute, reason }) =>
    apiClient.put(`/kitchens/${encodeURIComponent(kitchenId)}/hours`, {
      operatingStartMinute,
      operatingEndMinute,
      ...(reason ? { reason } : {}),
    }),
  // Delivery radius per kitchen. Viewing: any console admin. Saving: Super Admin only (enforced by the server).
  getCoverage: () => apiClient.get('/kitchens/coverage'),
  updateCoverage: (kitchenId, { radiusMeters, enabled, expectedVersion, reason }) =>
    apiClient.put(`/kitchens/${encodeURIComponent(kitchenId)}/coverage`, {
      radiusMeters,
      enabled,
      expectedVersion,
      ...(reason ? { reason } : {}),
    }),
};

