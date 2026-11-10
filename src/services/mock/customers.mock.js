import { mockCustomers } from '../../data/customersData';

/**
 * Customers Mock Service with CRUD and status mutation
 */
export const customersMockService = {
  async getCustomers({ cityId, search, status } = {}) {
    await new Promise((r) => setTimeout(r, 120));
    let result = [...mockCustomers];

    if (cityId && cityId !== 'ALL') {
      result = result.filter((c) => c.cityId === cityId);
    }

    if (status && status !== 'ALL') {
      result = result.filter((c) => c.status === status);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.id.toLowerCase().includes(q)
      );
    }

    return { data: result, total: result.length };
  },

  async getCustomerById(id) {
    await new Promise((r) => setTimeout(r, 100));
    const customer = mockCustomers.find((c) => c.id === id);
    if (!customer) throw new Error('Customer not found');
    return { data: customer };
  },

  async updateCustomerStatus(id, { status, reason }) {
    await new Promise((r) => setTimeout(r, 200));
    const customer = mockCustomers.find((c) => c.id === id);
    if (!customer) throw new Error('Customer not found');
    customer.status = status;
    return { data: customer, audit: { reason, timestamp: new Date().toISOString() } };
  },

  async updateCustomer(id, data) {
    await new Promise((r) => setTimeout(r, 150));
    const index = mockCustomers.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Customer not found');
    mockCustomers[index] = { ...mockCustomers[index], ...data };
    return { data: mockCustomers[index] };
  },
};

