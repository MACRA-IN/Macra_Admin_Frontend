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
  // Sends the canonical strict payload accepted by both current VM and updated macra-server.
  updateCoverage: (kitchenId, { maxDeliveryRoadDistanceMeters, radiusMeters, enabled, expectedVersion, reason }) =>
    apiClient.put(`/kitchens/${encodeURIComponent(kitchenId)}/coverage`, {
      radiusMeters: radiusMeters ?? maxDeliveryRoadDistanceMeters,
      enabled,
      expectedVersion,
      ...(reason ? { reason } : {}),
    }),
  checkCoverageRoute: (kitchenId, { address, latitude, longitude, limitMetersOverride }) =>
    apiClient.post(`/kitchens/${encodeURIComponent(kitchenId)}/coverage/check-route`, {
      ...(address ? { address } : {}),
      ...(latitude != null ? { latitude } : {}),
      ...(longitude != null ? { longitude } : {}),
      ...(limitMetersOverride != null ? { limitMetersOverride } : {}),
    }),
  getCoverageIsochrone: (kitchenId, { distanceMeters } = {}) =>
    apiClient.get(
      `/kitchens/${encodeURIComponent(kitchenId)}/coverage/isochrone${distanceMeters ? `?distanceMeters=${encodeURIComponent(distanceMeters)}` : ''}`
    ),
};

