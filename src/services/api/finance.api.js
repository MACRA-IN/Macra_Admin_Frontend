import { apiClient } from '../client';

export const financeApiService = {
  getReconciliation: (cityId) => apiClient.get('/finance/reconciliation', { params: { city_id: cityId } }),
  getTransactions: (cityId) => apiClient.get('/finance/transactions', { params: { city_id: cityId } }),
};

