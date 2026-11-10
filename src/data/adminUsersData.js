/**
 * Macra Admin — Administrators & RBAC Dataset
 */
export const mockAdminUsers = [
  {
    id: 'adm-01',
    name: 'Priya Sharma',
    email: 'priya.sharma@macra.internal',
    role: 'SUPER_ADMIN',
    assignedCities: ['ALL'],
    status: 'ACTIVE',
    lastActiveAt: 'Just now',
    createdAt: '2025-06-01',
  },
  {
    id: 'adm-02',
    name: 'Rahul Varma',
    email: 'rahul.v@macra.internal',
    role: 'OPERATIONS_MANAGER',
    assignedCities: ['hyd-01'],
    status: 'ACTIVE',
    lastActiveAt: '12 mins ago',
    createdAt: '2025-08-15',
  },
  {
    id: 'adm-03',
    name: 'Sneha Rao',
    email: 'sneha.r@macra.internal',
    role: 'FINANCE_MANAGER',
    assignedCities: ['ALL'],
    status: 'ACTIVE',
    lastActiveAt: '1 hour ago',
    createdAt: '2025-09-01',
  },
  {
    id: 'adm-04',
    name: 'Amit Patel',
    email: 'amit.p@macra.internal',
    role: 'SUPPORT_MANAGER',
    assignedCities: ['blr-01'],
    status: 'ACTIVE',
    lastActiveAt: '35 mins ago',
    createdAt: '2025-11-20',
  },
];

