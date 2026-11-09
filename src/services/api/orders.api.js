import { apiClient } from '../client';

/**
 * Stage B Orders API Client
 * Signature mirrors src/services/mock/orders.mock.js exactly
 */
export const ordersApiService = {
  getOrders: (params) => apiClient.get('/orders', { params }),
  getOrderById: (orderId) => apiClient.get(`/orders/${orderId}`),
  cancelOrder: (orderId, reason) => apiClient.post(`/orders/${orderId}/cancel`, { reason }),
  reassignKitchen: (orderId, newKitchenId, reason) =>
    apiClient.post(`/orders/${orderId}/reassign-kitchen`, { kitchenId: newKitchenId, reason }),
  reassignRaider: (orderId, newRaiderId, reason) =>
    apiClient.post(`/orders/${orderId}/reassign-raider`, { raiderId: newRaiderId, reason }),
};

