/**
 * Backend endpoints (Stage B).
 * EXPO_PUBLIC_API_BASE_URL  -> admin console API, e.g. https://api.example.com/api/v1/admin/console
 * EXPO_PUBLIC_AUTH_BASE_URL -> staff auth API,    e.g. https://api.example.com/api/v1/auth
 * When the auth URL is not set it is derived from the console URL.
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.34-100-197-170.sslip.io/api/v1/admin/console';

export const AUTH_BASE_URL =
  process.env.EXPO_PUBLIC_AUTH_BASE_URL || API_BASE_URL.replace(/\/admin(\/console)?\/?$/, '/auth');

/** /api/v1/admin (parent of the console API): admin routes mounted outside the console, e.g. invoice-config. */
export const ADMIN_ROOT_URL = API_BASE_URL.replace(/\/console\/?$/, '');

// Backend staff roles that may use the admin console (enforced server-side by authorizeKitchenRoles).
export const ADMIN_BACKEND_ROLES = ['SUPER_ADMIN', 'ORGANIZATION_ADMIN'];
