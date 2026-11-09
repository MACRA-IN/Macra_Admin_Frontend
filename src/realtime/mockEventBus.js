/**
 * Mock Event Bus for simulated real-time events in Stage A
 * Emits order status updates, raider location movements, and inventory warnings
 */

class MockEventBus {
  constructor() {
    /** @type {Map<string, Set<Function>>} */
    this.listeners = new Map();
    this.timer = null;
    this.isRunning = false;
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(cb => {
        try {
          cb(data);
        } catch (e) {
          // Prevent single handler crash from breaking event bus
        }
      });
    }
    // Also emit to wildcard listener
    if (this.listeners.has('*')) {
      this.listeners.get('*').forEach(cb => cb({ event, data }));
    }
  }

  start(intervalMs = 5000) {
    if (this.isRunning) return;
    this.isRunning = true;

    this.timer = setInterval(() => {
      this.emitSimulationEvent();
    }, intervalMs);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
  }

  emitSimulationEvent() {
    const eventTypes = [
      'order.status_changed',
      'raider.location',
      'inventory.low_stock',
    ];

    const chosen = eventTypes[Math.floor(Math.random() * eventTypes.length)];

    if (chosen === 'order.status_changed') {
      this.emit('order.status_changed', {
        orderId: `MAC-2026-00${Math.floor(Math.random() * 200 + 100)}`,
        status: ['PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'][Math.floor(Math.random() * 3)],
        timestamp: new Date().toISOString(),
      });
    } else if (chosen === 'raider.location') {
      this.emit('raider.location', {
        raiderId: `R-${Math.floor(Math.random() * 15 + 1)}`,
        lat: 17.4435 + (Math.random() - 0.5) * 0.05,
        lng: 78.3772 + (Math.random() - 0.5) * 0.05,
        speedKmH: Math.floor(Math.random() * 35 + 10),
        batteryPercent: Math.floor(Math.random() * 50 + 50),
        timestamp: new Date().toISOString(),
      });
    } else if (chosen === 'inventory.low_stock') {
      this.emit('inventory.low_stock', {
        kitchenId: 'k-hyd-01',
        kitchenName: 'Hitec City Cloud Kitchen',
        ingredient: ['Organic Paneer', 'Avocado', 'Almond Milk', 'Greek Yogurt'][Math.floor(Math.random() * 4)],
        currentKg: (Math.random() * 2 + 1).toFixed(1),
        thresholdKg: 5,
        timestamp: new Date().toISOString(),
      });
    }
  }
}

export const mockEventBus = new MockEventBus();

// Auto-start event bus in browser environment if mock mode enabled
if (typeof window !== 'undefined' && process.env.EXPO_PUBLIC_USE_MOCK === 'true') {
  mockEventBus.start(6000);
}

