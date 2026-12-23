import { io } from 'socket.io-client';
import { API_BASE_URL } from '../config/api';
import { tokenStorage } from '../auth/tokenStorage';
import { refreshAccessToken } from '../services/client';

/**
 * Realtime client (Socket.IO to the Macra server, authenticated with the staff access token).
 * Server events (order:created | order:paid | order:updated | order:cancelled) are re-emitted
 * under their own names and as 'order.status_changed' for screens using the older channel name.
 */
const SERVER_ORDER_EVENTS = ['order:created', 'order:paid', 'order:ready', 'order:updated', 'order:cancelled'];

function socketOrigin() {
  if (process.env.EXPO_PUBLIC_WS_URL) return process.env.EXPO_PUBLIC_WS_URL;
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return API_BASE_URL;
  }
}

class RealtimeClient {
  constructor() {
    this.socket = null;
    this.listeners = new Map(); // channel -> Set<callback>
  }

  emitLocal(channel, data) {
    const set = this.listeners.get(channel);
    if (!set) return;
    set.forEach((cb) => {
      try {
        cb(data);
      } catch {
        // a listener failing must not break the others
      }
    });
  }

  connect() {
    if (this.socket || !tokenStorage.getAccessToken()) return;
    this.socket = io(socketOrigin(), {
      transports: ['polling', 'websocket'],
      // Read the token on every (re)connect so refreshed tokens are used.
      auth: (cb) => cb({ token: tokenStorage.getAccessToken() }),
      reconnection: true,
      reconnectionDelayMax: 10000,
    });
    SERVER_ORDER_EVENTS.forEach((event) => {
      this.socket.on(event, (payload) => {
        this.emitLocal(event, payload);
        this.emitLocal('order.status_changed', { ...payload, event });
      });
    });
    // A Super Admin changed a kitchen's delivery radius.
    this.socket.on('kitchen:coverage-updated', (payload) => this.emitLocal('kitchen:coverage-updated', payload));
    this.socket.on('connect', () => this.emitLocal('connection', { connected: true }));
    this.socket.on('disconnect', (reason) => this.emitLocal('connection', { connected: false, reason }));
    this.socket.on('connect_error', (err) => {
      this.emitLocal('connection', { connected: false, reason: err?.message || 'connect_error' });
      const msg = String(err?.message || '').toLowerCase();
      if ((msg.includes('token') || msg.includes('auth')) && !this._refreshing) {
        this._refreshing = refreshAccessToken()
          .catch(() => this.disconnect())
          .finally(() => {
            this._refreshing = null;
          });
      }
    });
  }

  subscribe(channel, callback) {
    if (!this.listeners.has(channel)) this.listeners.set(channel, new Set());
    this.listeners.get(channel).add(callback);
    return () => this.listeners.get(channel)?.delete(callback);
  }

  disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const realtimeClient = new RealtimeClient();

// Reconnect Socket.IO and emit refresh event when returning to foreground or back online
if (typeof window !== 'undefined') {
  const handleResume = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (!tokenStorage.getAccessToken()) return;
    if (!realtimeClient.socket) {
      realtimeClient.connect();
    } else if (!realtimeClient.socket.connected) {
      realtimeClient.socket.connect();
    }
    realtimeClient.emitLocal('connection', { connected: true, resumed: true });
  };
  window.addEventListener('online', handleResume);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleResume);
  }
}
