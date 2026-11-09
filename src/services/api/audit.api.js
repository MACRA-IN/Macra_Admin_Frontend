import { apiClient } from '../client';

export const auditApiService = {
  getAuditLogs: (params) => apiClient.get('/audit-logs', { params }),
};

