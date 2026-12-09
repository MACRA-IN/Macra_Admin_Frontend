import { io } from 'socket.io-client';
import { mockEventBus } from './mockEventBus';
import { API_BASE_URL, IS_MOCK } from '../config/api';
import { tokenStorage } from '../auth/tokenStorage';

/**
 * Realtime client.
 *   Mock mode (EXPO_PUBLIC_USE_MOCK=true): local simulated events.
 *   Real mode: Socket.IO to the Macra server (same origin as the API, path /socket.io), authenticated
 *   with the staff access token. Admin roles join the "org" room and receive every order event.
 *
 * Server events (order:created | order:paid | order:updated | order:cancelled) are re-emitted
 * under their own names and as 'order.status_changed' for screens using the older channel name.
 */
const SERVER_ORDER_EVENTS = ['order:created', 'order:paid', 'order:updated', 'order:cancelled'];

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
    this.isMock = IS_MOCK;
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
    if (this.isMock) {
      mockEventBus.start();
      return;
    }
    if (this.socket || !tokenStorage.getAccessToken()) return;
    this.socket = io(socketOrigin(), {
      transports: ['websocket', 'polling'],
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
    this.socket.on('connect', () => this.emitLocal('connection', { connected: true }));
    this.socket.on('disconnect', (reason) => this.emitLocal('connection', { connected: false, reason }));
  }

  subscribe(channel, callback) {
    if (this.isMock) {
      return mockEventBus.on(channel, callback);
    }
    if (!this.listeners.has(channel)) this.listeners.set(channel, new Set());
    this.listeners.get(channel).add(callback);
    return () => this.listeners.get(channel)?.delete(callback);
  }

  disconnect() {
    if (this.isMock) {
      mockEventBus.stop();
      return;
    }
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const realtimeClient = new RealtimeClient();
