export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OPERATIONS_MANAGER: 'OPERATIONS_MANAGER',
  FINANCE_MANAGER: 'FINANCE_MANAGER',
  SUPPORT_MANAGER: 'SUPPORT_MANAGER',
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.OPERATIONS_MANAGER]: 'Operations Manager',
  [ROLES.FINANCE_MANAGER]: 'Finance Manager',
  [ROLES.SUPPORT_MANAGER]: 'Support Manager',
  ORGANIZATION_ADMIN: 'Organization Admin',
};

export const CITIES = [
  { id: 'hyd-01', name: 'Hyderabad', code: 'HYD', active: true },
  { id: 'blr-01', name: 'Bengaluru', code: 'BLR', active: true },
  { id: 'che-01', name: 'Chennai', code: 'CHE', active: false, planned: true },
];

