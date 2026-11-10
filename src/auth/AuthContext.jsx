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
  phone: '+919876543210',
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
  const [user, setUser] = useState(null);
  const [activeCityId, setActiveCityId] = useState('ALL');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionExpiredModalVisible, setSessionExpiredModalVisible] = useState(false);

  const sendOtp = useCallback(async (phone) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      const cleanPhone = (phone || '').replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        throw new Error('Please enter a valid 10-digit mobile number.');
      }
      return { success: true, message: 'OTP sent successfully', demoOtp: '123456' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginWithPhone = useCallback(async (phone, otp) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      const cleanPhone = (phone || '').replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        throw new Error('Please enter a valid 10-digit mobile number.');
      }
      if (!otp || otp.trim().length !== 6) {
        throw new Error('Please enter a valid 6-digit OTP code.');
      }
      const loggedUser = {
        ...DEFAULT_USER,
        phone: `+91${cleanPhone.slice(-10)}`,
        lastLoginAt: new Date().toISOString(),
      };
      setUser(loggedUser);
      tokenStorage.setAccessToken('mock_jwt_access_token_' + Date.now());
      return { success: true, user: loggedUser };
    } finally {
      setIsLoading(false);
    }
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
      [ROLES.SUPER_ADMIN]: 'Priya',
      [ROLES.OPERATIONS_MANAGER]: 'Vikram',
      [ROLES.FINANCE_MANAGER]: 'Rohan',
      [ROLES.SUPPORT_MANAGER]: 'Ananya',
    };

    const roleLastNames = {
      [ROLES.SUPER_ADMIN]: 'Sharma',
      [ROLES.OPERATIONS_MANAGER]: 'Mehta',
      [ROLES.FINANCE_MANAGER]: 'Singhania',
      [ROLES.SUPPORT_MANAGER]: 'Deshmukh',
    };

    const updatedUser = {
      id: `usr_${role.toLowerCase()}`,
      email: `${role.toLowerCase()}@macra.in`,
      firstName: roleFirstNames[role] || 'Admin',
      lastName: roleLastNames[role] || 'User',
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
    loginWithPhone,
    sendOtp,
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

