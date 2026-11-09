import { mockReconciliationSummary, mockOrders } from './mockStore';

const SIMULATED_LATENCY_MS = 250;

export const financeMockService = {
  async getReconciliation(cityId = 'ALL') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    return { success: true, data: mockReconciliationSummary };
  },

  async getTransactions(cityId = 'ALL') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const transactions = mockOrders.map((o) => ({
      id: `txn_${o.id}`,
      orderId: o.id,
      customerName: o.customerName,
      grossPaise: o.total,
      gatewayFeePaise: Math.round(o.total * 0.0236),
      netPaise: o.total - Math.round(o.total * 0.0236),
      paymentStatus: o.paymentStatus,
      paymentMethod: 'UPI / Razorpay',
      razorpayPaymentId: `pay_${Math.random().toString(36).substring(2, 10)}`,
      createdAt: o.createdAt,
    }));
    return { success: true, data: transactions };
  },
};

