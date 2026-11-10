/**
 * Macra Admin — Financial Transactions & Settlements Dataset
 */
export const mockTransactions = [
  {
    id: 'txn-101',
    orderId: 'ord-1001',
    customerName: 'Ananya Deshmukh',
    type: 'PAYMENT',
    amountPaise: 72290,
    feePaise: 1445, // 2% gateway fee
    netSettledPaise: 70845,
    method: 'UPI',
    gatewayPaymentId: 'pay_Nz99a1b2c3d4e5',
    status: 'CAPTURED',
    createdAt: '2026-03-09T10:15:00Z',
  },
  {
    id: 'txn-102',
    orderId: 'ord-1002',
    customerName: 'Vikramaditya Varma',
    type: 'PAYMENT',
    amountPaise: 82190,
    feePaise: 1644,
    netSettledPaise: 80546,
    method: 'CARD',
    gatewayPaymentId: 'pay_Kx11b2c3d4e5f6',
    status: 'CAPTURED',
    createdAt: '2026-03-09T09:45:00Z',
  },
  {
    id: 'txn-103',
    orderId: 'ord-1003',
    customerName: 'Neha Chawla',
    type: 'PAYMENT',
    amountPaise: 57340,
    feePaise: 1147,
    netSettledPaise: 56193,
    method: 'UPI',
    gatewayPaymentId: 'pay_Mh88x7y6z5w4v3',
    status: 'SETTLED',
    createdAt: '2026-03-09T08:30:00Z',
  },
  {
    id: 'txn-104',
    orderId: 'ord-1005',
    customerName: 'Siddharth Menon',
    type: 'REFUND',
    amountPaise: 50345,
    feePaise: 0,
    netSettledPaise: -50345,
    method: 'UPI',
    gatewayPaymentId: 'rfnd_Qq99w8e7r6t5y4',
    status: 'PROCESSED',
    reason: 'Pre-preparation cancellation approval',
    createdAt: '2026-03-09T08:00:00Z',
  },
];

export const mockReconciliationDiscrepancies = [
  {
    id: 'rec-01',
    orderId: 'ord-0988',
    gatewayPaymentId: 'pay_Jk1234567890',
    gatewayStatus: 'CAPTURED',
    gatewayAmountPaise: 48900,
    ledgerStatus: 'CAPTURED',
    ledgerAmountPaise: 48900,
    bankSettlementPaise: 47922, // 48900 - 2% fee
    discrepancyType: 'NONE',
    resolved: true,
  },
  {
    id: 'rec-02',
    orderId: 'ord-0942',
    gatewayPaymentId: 'pay_Xx9876543210',
    gatewayStatus: 'CAPTURED',
    gatewayAmountPaise: 64900,
    ledgerStatus: 'PENDING',
    ledgerAmountPaise: 0,
    bankSettlementPaise: 0,
    discrepancyType: 'MISSED_WEBHOOK',
    resolved: false,
    notes: 'Gateway capture verified; local ledger update queued for automatic retry.',
  },
];

