import { apiClient } from '../client';

export const financeApiService = {
  getReconciliation: (cityId) => apiClient.get('/finance/reconciliation', { params: { city_id: cityId } }),
  getTransactions: (cityId) => apiClient.get('/finance/transactions', { params: { city_id: cityId } }),

  // Cash on delivery: collection by riders (PENDING_COLLECTION / COLLECTED / COLLECTION_FAILED / CANCELLED)
  // and settlement of collected cash with Macra (UNSETTLED / SETTLED), tracked separately.
  getCodSummary: () => apiClient.get('/finance/cod/summary'),
  listCodCollections: (params = {}) => apiClient.get('/finance/cod', { params }),
  settleCodCollections: ({ orderIds, reference, notes, reason }) =>
    apiClient.post('/finance/cod/settle', { orderIds, reference, notes, reason }),

  reconcileOrderPayment: (orderId) =>
    apiClient.post(`/finance/payments/${encodeURIComponent(orderId)}/reconcile`),
  refundOrderPayment: (orderId, { amountPaise, reason }) =>
    apiClient.post(`/finance/payments/${encodeURIComponent(orderId)}/refund`, {
      ...(amountPaise != null ? { amountPaise } : {}),
      reason,
    }),
};
