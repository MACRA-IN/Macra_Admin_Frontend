/**
 * Macra Admin — Immutable Audit Logs Dataset
 */
export const mockAuditLogs = [
  {
    id: 'aud-901',
    adminId: 'adm-01',
    adminName: 'Priya Sharma',
    role: 'SUPER_ADMIN',
    action: 'DISH_PUBLISHED',
    module: 'CATALOG',
    entityId: 'dish-01',
    entityName: 'Grilled Herb Chicken Bowl',
    timestamp: '2026-03-09T09:15:00Z',
    description: 'Published Grilled Herb Chicken Bowl with updated protein ratio (44g).',
    changes: {
      before: { status: 'DRAFT', protein: 38 },
      after: { status: 'PUBLISHED', protein: 44 },
    },
  },
  {
    id: 'aud-902',
    adminId: 'adm-02',
    adminName: 'Rahul Varma',
    role: 'OPERATIONS_MANAGER',
    action: 'RAIDER_REASSIGNED',
    module: 'ORDERS',
    entityId: 'ord-1001',
    entityName: 'Order ord-1001',
    timestamp: '2026-03-09T09:30:00Z',
    description: 'Manually reassigned Raider from rd-04 to rd-03 due to traffic deadlock.',
    changes: {
      before: { raiderId: 'rd-04', raiderName: 'Chiranjeevi V' },
      after: { raiderId: 'rd-03', raiderName: 'Raju Naidu' },
    },
  },
  {
    id: 'aud-903',
    adminId: 'adm-03',
    adminName: 'Sneha Rao',
    role: 'FINANCE_MANAGER',
    action: 'REFUND_APPROVED',
    module: 'FINANCE',
    entityId: 'ord-1005',
    entityName: 'Order ord-1005',
    timestamp: '2026-03-09T08:15:00Z',
    description: 'Approved full refund of ₹503.45 via UPI for pre-preparation customer cancellation.',
    changes: {
      before: { paymentStatus: 'PAID', refundAmount: 0 },
      after: { paymentStatus: 'REFUNDED', refundAmount: 50345 },
    },
  },
];

