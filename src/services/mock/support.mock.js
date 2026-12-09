import { mockTickets } from './mockStore';

const SIMULATED_LATENCY_MS = 250;

export const supportMockService = {
  async getTickets({ status, category } = {}) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    let filtered = [...mockTickets];
    if (status && status !== 'ALL') {
      filtered = filtered.filter((t) => t.status === status);
    }
    if (category && category !== 'ALL') {
      filtered = filtered.filter((t) => t.category === category);
    }
    return { success: true, data: filtered };
  },

  async getTicketById(ticketId) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const ticket = mockTickets.find((t) => t.id === ticketId);
    if (!ticket) throw { code: 'TICKET_NOT_FOUND', message: 'Ticket not found' };
    return { success: true, data: ticket };
  },

  async updateStatus(ticketId, status) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const ticket = mockTickets.find((t) => t.id === ticketId);
    if (!ticket) throw { code: 'TICKET_NOT_FOUND', message: 'Ticket not found' };
    ticket.status = status;
    ticket.updatedAt = new Date().toISOString();
    return { success: true, data: ticket };
  },

  async addMessage(ticketId, text, sender = 'AGENT') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const ticket = mockTickets.find((t) => t.id === ticketId);
    if (!ticket) throw { code: 'TICKET_NOT_FOUND', message: 'Ticket not found' };

    const newMsg = {
      id: `msg-${Date.now()}`,
      sender,
      text,
      timestamp: new Date().toISOString(),
    };
    ticket.messages.push(newMsg);
    ticket.updatedAt = new Date().toISOString();
    return { success: true, data: ticket };
  },
};

