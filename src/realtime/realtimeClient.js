import { mockEventBus } from './mockEventBus';

/**
 * Realtime Client Abstraction
 * In Stage A: uses mockEventBus for local real-time simulations
 * In Stage B: connects via WebSocket / SSE to backend server
 */
class RealtimeClient {
  constructor() {
    this.isMock = process.env.EXPO_PUBLIC_USE_MOCK === 'true';
    this.socket = null;
  }

  connect(token) {
    if (this.isMock) {
      mockEventBus.start();
      return;
    }
    // Stage B WebSocket placeholder
    const wsUrl = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:5000';
    try {
      this.socket = new WebSocket(`${wsUrl}?token=${token}`);
    } catch (e) {
      // WebSocket connection error handling
    }
  }

  subscribe(channel, callback) {
    if (this.isMock) {
      return mockEventBus.on(channel, callback);
    }
    // Stage B WebSocket subscriber placeholder
    return () => {};
  }

  disconnect() {
    if (this.isMock) {
      mockEventBus.stop();
      return;
    }
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export const realtimeClient = new RealtimeClient();

