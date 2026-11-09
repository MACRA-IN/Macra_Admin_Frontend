import { apiClient } from '../client';

export const supportApiService = {
  getTickets: (params) => apiClient.get('/support/tickets', { params }),
  addMessage: (ticketId, text, sender) => apiClient.post(`/support/tickets/${ticketId}/messages`, { text, sender }),
};

