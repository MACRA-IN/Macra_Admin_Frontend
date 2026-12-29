import { ROLES } from '../config/roles';

/**
 * Granular Permission Matrix for Macra Admin
 * Role -> Module -> Actions[]
 * Actions: view, create, edit, approve, publish, refund, export, delete
 */
export const PERMISSION_MATRIX = {
  [ROLES.SUPER_ADMIN]: {
    dashboard: ['view', 'export'],
    orders: ['view', 'create', 'edit', 'approve', 'publish', 'refund', 'export', 'delete'],
    catalog: ['view', 'create', 'edit', 'approve', 'publish', 'delete'],
    pricing: ['view', 'create', 'edit', 'approve', 'delete'],
    analytics: ['view', 'export'],
    kitchens: ['view', 'create', 'edit', 'approve', 'delete'],
    raiders: ['view', 'create', 'edit', 'approve', 'delete'],
    customers: ['view', 'create', 'edit', 'delete'],
    expansion: ['view', 'create', 'edit', 'approve', 'delete'],
    finance: ['view', 'create', 'edit', 'approve', 'refund', 'export'],
    support: ['view', 'create', 'edit', 'approve', 'delete'],
    notifications: ['view', 'create', 'edit', 'delete'],
    adminUsers: ['view', 'create', 'edit', 'approve', 'delete'],
    auditLogs: ['view', 'export'],
    settings: ['view', 'edit'],
  },

  ORGANIZATION_ADMIN: {
    dashboard: ['view', 'export'],
    orders: ['view', 'create', 'edit', 'approve', 'export'],
    catalog: ['view', 'create', 'edit', 'approve', 'publish'],
    pricing: ['view', 'create', 'edit'],
    analytics: ['view', 'export'],
    kitchens: ['view', 'create', 'edit', 'approve'],
    raiders: ['view', 'create', 'edit', 'approve'],
    customers: ['view', 'edit'],
    expansion: ['view', 'edit', 'approve'],
    finance: ['view', 'export'],
    support: ['view', 'create', 'edit', 'approve'],
    notifications: ['view', 'create', 'edit'],
    adminUsers: ['view'],
    auditLogs: ['view', 'export'],
    settings: ['view'],
  },

  [ROLES.OPERATIONS_MANAGER]: {
    dashboard: ['view'],
    orders: ['view', 'edit', 'export'], // Kitchen/raider reassign, cancel
    catalog: ['view', 'edit'], // Kitchen availability toggle
    pricing: ['view'],
    analytics: ['view', 'export'],
    kitchens: ['view', 'edit', 'approve'], // Status toggle, procurement approval
    raiders: ['view', 'edit', 'approve'], // Manual dispatch assignment
    customers: ['view'],
    expansion: ['view', 'edit', 'approve'],
    finance: [],
    support: ['view'],
    notifications: [],
    adminUsers: [],
    auditLogs: [],
    settings: ['view'],
  },

  [ROLES.FINANCE_MANAGER]: {
    dashboard: ['view', 'export'],
    orders: ['view', 'export'],
    catalog: ['view'],
    pricing: ['view', 'create', 'edit'],
    analytics: ['view', 'export'],
    kitchens: ['view'],
    raiders: [],
    customers: ['view'],
    expansion: [],
    finance: ['view', 'create', 'edit', 'approve', 'refund', 'export'],
    support: ['view'],
    notifications: [],
    adminUsers: [],
    auditLogs: ['view', 'export'],
    settings: ['view'],
  },

  [ROLES.SUPPORT_MANAGER]: {
    dashboard: ['view'],
    orders: ['view'],
    catalog: ['view'],
    pricing: ['view'],
    analytics: [],
    kitchens: ['view'],
    raiders: ['view'],
    customers: ['view', 'edit'],
    expansion: [],
    finance: [],
    support: ['view', 'create', 'edit', 'approve'],
    notifications: ['view', 'create'],
    adminUsers: [],
    auditLogs: [],
    settings: [],
  },
};

