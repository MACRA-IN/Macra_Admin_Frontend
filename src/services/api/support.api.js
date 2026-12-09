import { apiClient } from '../client';

export const supportApiService = {
  getTickets: (params) => apiClient.get('/support/tickets', { params }),
  getTicketById: (ticketId) => apiClient.get(`/support/tickets/${ticketId}`),
  addMessage: (ticketId, text, sender) => apiClient.post(`/support/tickets/${ticketId}/messages`, { text, sender }),
  updateStatus: (ticketId, status, reason) => apiClient.patch(`/support/tickets/${ticketId}/status`, { status, reason }),
};
