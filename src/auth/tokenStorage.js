/**
 * Session Token Storage Abstraction
 * Keeps tokens in memory and mirrors them to web localStorage across browser reloads (Ctrl+R).
 * Explicitly cleared on logout or terminal 401 refresh failure.
 */

const ACCESS_KEY = 'macra_admin_access_token';
const REFRESH_KEY = 'macra_admin_refresh_token';
const USER_KEY = 'macra_admin_user';

const readStorage = (key) => {
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    if (window.localStorage) window.localStorage.removeItem(key);
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key, value) => {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    if (value == null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {}
};

let inMemoryAccessToken = readStorage(ACCESS_KEY);
let inMemoryRefreshToken = readStorage(REFRESH_KEY);

export const tokenStorage = {
  getAccessToken: () => inMemoryAccessToken || readStorage(ACCESS_KEY),
  setAccessToken: (token) => {
    inMemoryAccessToken = token;
    writeStorage(ACCESS_KEY, token);
  },
  clearAccessToken: () => {
    inMemoryAccessToken = null;
    inMemoryRefreshToken = null;
    writeStorage(ACCESS_KEY, null);
    writeStorage(REFRESH_KEY, null);
    writeStorage(USER_KEY, null);
  },
  getRefreshToken: () => inMemoryRefreshToken || readStorage(REFRESH_KEY),
  setRefreshToken: (token) => {
    inMemoryRefreshToken = token;
    writeStorage(REFRESH_KEY, token);
  },
  getUser: () => {
    const raw = readStorage(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  setUser: (user) => {
    writeStorage(USER_KEY, user ? JSON.stringify(user) : null);
  },
};
