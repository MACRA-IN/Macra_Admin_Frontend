/**
 * In-Memory Token Storage Abstraction
 * SECURITY RULE: Access tokens must NEVER be stored in localStorage or sessionStorage (XSS vulnerability).
 * The access token and the refresh token live strictly in JavaScript module memory during the session.
 * (The backend's httpOnly refresh cookie is SameSite=strict, so cross-subdomain admin hosts send the
 * refresh token in the request body instead.)
 */

let inMemoryAccessToken = null;
let inMemoryRefreshToken = null;

export const tokenStorage = {
  getAccessToken: () => inMemoryAccessToken,
  setAccessToken: (token) => {
    inMemoryAccessToken = token;
  },
  clearAccessToken: () => {
    inMemoryAccessToken = null;
    inMemoryRefreshToken = null;
  },
  getRefreshToken: () => inMemoryRefreshToken,
  setRefreshToken: (token) => {
    inMemoryRefreshToken = token;
  },
};
