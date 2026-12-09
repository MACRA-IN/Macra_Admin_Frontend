/**
 * Backend endpoints (Stage B).
 * EXPO_PUBLIC_API_BASE_URL  -> admin console API, e.g. https://api.example.com/api/v1/admin/console
 * EXPO_PUBLIC_AUTH_BASE_URL -> staff auth API,    e.g. https://api.example.com/api/v1/auth
 * When the auth URL is not set it is derived from the console URL.
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1/admin/console';

export const AUTH_BASE_URL =
  process.env.EXPO_PUBLIC_AUTH_BASE_URL || API_BASE_URL.replace(/\/admin(\/console)?\/?$/, '/auth');

export const IS_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== 'false';

// Backend staff roles that may use the admin console (enforced server-side by authorizeKitchenRoles).
export const ADMIN_BACKEND_ROLES = ['SUPER_ADMIN', 'ORGANIZATION_ADMIN'];
