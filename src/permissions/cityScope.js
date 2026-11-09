import { ROLES } from '../config/roles';

/**
 * Check if a city is within the user's authorized scope
 * NOTE: UI city filtering is for presentation. Backend enforceCityScope middleware
 * enforces SQL WHERE city_id IN (...) on all database operations.
 * 
 * @param {import('../types').AdminUser} user
 * @param {string} cityId - City ID or 'ALL'
 * @returns {boolean}
 */
export function inCityScope(user, cityId) {
  if (!user || !user.role) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;
  if (!user.cityIds || !user.cityIds.length) return false;

  if (cityId === 'ALL') {
    // Only users with access to all configured cities or SUPER_ADMIN can view 'ALL'
    return user.cityIds.includes('*');
  }

  return user.cityIds.includes('*') || user.cityIds.includes(cityId);
}

