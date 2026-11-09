/**
 * In-Memory Token Storage Abstraction
 * SECURITY RULE: Access tokens must NEVER be stored in localStorage or sessionStorage (XSS vulnerability).
 * The access token lives strictly in JavaScript module memory during the session.
 */

let inMemoryAccessToken = null;

export const tokenStorage = {
  getAccessToken: () => inMemoryAccessToken,
  setAccessToken: (token) => {
    inMemoryAccessToken = token;
  },
  clearAccessToken: () => {
    inMemoryAccessToken = null;
  },
};

