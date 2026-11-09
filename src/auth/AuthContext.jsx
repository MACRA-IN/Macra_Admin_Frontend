import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ROLES, CITIES } from '../config/roles';
import { tokenStorage } from './tokenStorage';
import { can } from '../permissions/can';
import { inCityScope } from '../permissions/cityScope';

const AuthContext = createContext(null);

// Default mock Super Admin user for immediate development & demo
const DEFAULT_USER = {
  id: 'usr_sa_01',
  email: 'superadmin@macra.in',
  firstName: 'Priya',
  lastName: 'Sharma',
  role: ROLES.SUPER_ADMIN,
  cityIds: ['*'], // Access to all cities
  isActive: true,
  permVersion: 1,
  lastLoginAt: new Date().toISOString(),
  createdAt: '2026-01-01T00:00:00Z',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER);
  const [activeCityId, setActiveCityId] = useState('ALL');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionExpiredModalVisible, setSessionExpiredModalVisible] = useState(false);

  // Initialize in-memory access token
  useEffect(() => {
    tokenStorage.setAccessToken('mock_jwt_access_token_macra_admin');
  }, []);

  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    try {
      // Stage A: Mock authentication verification
      await new Promise(r => setTimeout(r, 400));
      const loggedUser = {
        ...DEFAULT_USER,
        email: email || DEFAULT_USER.email,
      };
      setUser(loggedUser);
      tokenStorage.setAccessToken('mock_jwt_access_token_' + Date.now());
      return { success: true };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clearAccessToken();
    setUser(null);
  }, []);

  // Development Role & City Switcher (Mock Mode only)
  const switchRole = useCallback((role, cityIds = ['*']) => {
    if (process.env.EXPO_PUBLIC_USE_MOCK !== 'true') return;

    const roleFirstNames = {
      [ROLES.SUPER_ADMIN]: 'Priya (Super Admin)',
      [ROLES.OPERATIONS_MANAGER]: 'Vikram (Ops Mgr)',
      [ROLES.FINANCE_MANAGER]: 'Rohan (Finance Mgr)',
      [ROLES.SUPPORT_MANAGER]: 'Ananya (Support Mgr)',
    };

    const updatedUser = {
      id: `usr_${role.toLowerCase()}`,
      email: `${role.toLowerCase()}@macra.in`,
      firstName: roleFirstNames[role] || 'Admin',
      lastName: 'User',
      role,
      cityIds,
      isActive: true,
      permVersion: 1,
      lastLoginAt: new Date().toISOString(),
      createdAt: '2026-01-01T00:00:00Z',
    };

    setUser(updatedUser);

    // Adjust active city if current selection falls out of scope
    if (!cityIds.includes('*') && !cityIds.includes(activeCityId)) {
      setActiveCityId(cityIds[0] || 'hyd-01');
    }
  }, [activeCityId]);

  const value = {
    user,
    isAuthenticated: !!user,
    activeCityId,
    setActiveCityId,
    login,
    logout,
    switchRole,
    isLoading,
    sessionExpiredModalVisible,
    setSessionExpiredModalVisible,
    can: (module, action) => can(user, module, action),
    inCityScope: (cityId) => inCityScope(user, cityId),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

