import { useAuth } from '../auth/AuthContext';

/**
 * Hook to access permission checking helpers
 */
export function usePermissions() {
  const { user, can, inCityScope } = useAuth();

  return {
    user,
    role: user?.role,
    can: (module, action) => can(module, action),
    inCityScope: (cityId) => inCityScope(cityId),
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
  };
}

