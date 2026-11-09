import { PERMISSION_MATRIX } from './permissionMatrix';
import { ROLES } from '../config/roles';

/**
 * Check if user has permission to perform action on a module
 * NOTE: UI permission checking is for user experience.
 * Backend middleware (authorize) strictly enforces the identical check on every API call.
 * 
 * @param {import('../types').AdminUser} user
 * @param {string} module - e.g. 'orders', 'finance', 'catalog'
 * @param {'view'|'create'|'edit'|'approve'|'publish'|'refund'|'export'|'delete'} action
 * @returns {boolean}
 */
export function can(user, module, action = 'view') {
  if (!user || !user.role) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;

  const rolePermissions = PERMISSION_MATRIX[user.role];
  if (!rolePermissions) return false;

  const moduleActions = rolePermissions[module];
  if (!moduleActions || !Array.isArray(moduleActions)) return false;

  return moduleActions.includes(action);
}

