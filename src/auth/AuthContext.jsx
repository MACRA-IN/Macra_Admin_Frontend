import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ROLES, CITIES } from '../config/roles';
import { tokenStorage } from './tokenStorage';
import { can } from '../permissions/can';
import { inCityScope } from '../permissions/cityScope';
import axios from 'axios';
import { AUTH_BASE_URL, ADMIN_BACKEND_ROLES } from '../config/api';

/** Staff auth call against the real backend; unwraps the { success, data } envelope. */
async function authRequest(path, body) {
  try {
    const response = await axios.post(`${AUTH_BASE_URL}${path}`, body, { withCredentials: true, timeout: 15000 });
    return response.data?.data ?? response.data;
  } catch (error) {
    const message =
      error.response?.data?.error?.message || error.response?.data?.message || error.message || 'Sign-in failed.';
    throw new Error(message);
  }
}

/** Map a backend staff session to the admin user model. */
function adminUserFromSession(session) {
  const staff = session?.staff;
  if (!staff || !ADMIN_BACKEND_ROLES.includes(staff.role)) {
    throw new Error('This account does not have Macra Admin access.');
  }
  const [firstName, ...rest] = String(staff.name || 'Admin').split(' ');
  tokenStorage.setAccessToken(session.accessToken);
  tokenStorage.setRefreshToken(session.refreshToken);
  const mapped = {
    id: staff.id,
    staffCode: staff.staffCode,
    email: staff.email,
    phone: staff.phone,
    firstName,
    lastName: rest.join(' '),
    // Keep the actual backend role so ORGANIZATION_ADMIN does not bypass client RBAC checks.
    role: staff.role === ROLES.SUPER_ADMIN ? ROLES.SUPER_ADMIN : staff.role,
    backendRole: staff.role,
    cityIds: staff.role === ROLES.SUPER_ADMIN ? ['*'] : (Array.isArray(staff.assignedCities) ? staff.assignedCities : ['*']),
    isActive: staff.isActive,
    permVersion: 1,
    lastLoginAt: new Date().toISOString(),
  };
  tokenStorage.setUser(mapped);
  return mapped;
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = tokenStorage.getUser();
    return saved && (tokenStorage.getAccessToken() || tokenStorage.getRefreshToken()) ? saved : null;
  });
  const [isHydrated, setIsHydrated] = useState(typeof window !== 'undefined');
  const [activeCityId, setActiveCityId] = useState('ALL');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionExpiredModalVisible, setSessionExpiredModalVisible] = useState(false);

  useEffect(() => {
    const saved = tokenStorage.getUser();
    const accessToken = tokenStorage.getAccessToken();
    const refreshToken = tokenStorage.getRefreshToken();
    if (saved && (accessToken || refreshToken)) {
      setUser(saved);
    }
    setIsHydrated(true);

    if (!accessToken && refreshToken) {
      axios
        .post(`${AUTH_BASE_URL}/token/refresh`, { refreshToken }, { withCredentials: true, timeout: 15000 })
        .then((res) => {
          const data = res.data?.data ?? res.data;
          if (data?.accessToken) {
            tokenStorage.setAccessToken(data.accessToken);
            import('../realtime/realtimeClient')
              .then(({ realtimeClient }) => realtimeClient?.connect?.())
              .catch(() => {});
          }
          if (data?.refreshToken) tokenStorage.setRefreshToken(data.refreshToken);
        })
        .catch((err) => {
          if (err?.response?.status === 401 || err?.response?.status === 403) {
            tokenStorage.clearAccessToken();
            setUser(null);
          }
        });
    }
  }, []);

  const sendOtp = useCallback(async (phone) => {
    setIsLoading(true);
    try {
      await authRequest('/otp/request', { phone: (phone || '').replace(/\D/g, '').slice(-10) });
      return { success: true, message: 'OTP sent successfully' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginWithPhone = useCallback(async (phone, otp) => {
    setIsLoading(true);
    try {
      const session = await authRequest('/otp/verify', {
        phone: (phone || '').replace(/\D/g, '').slice(-10),
        otp: (otp || '').trim(),
      });
      const loggedUser = adminUserFromSession(session);
      setUser(loggedUser);
      return { success: true, user: loggedUser };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    try {
      const session = await authRequest('/login', { identifier: email, password });
      const loggedUser = adminUserFromSession(session);
      setUser(loggedUser);
      return { success: true, user: loggedUser };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (refreshToken) {
      authRequest('/logout', { refreshToken }).catch(() => {});
    }
    tokenStorage.clearAccessToken();
    setUser(null);
  }, []);

  const value = {
    user,
    isHydrated,
    isAuthenticated: !!user,
    activeCityId,
    setActiveCityId,
    login,
    loginWithPhone,
    sendOtp,
    logout,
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

