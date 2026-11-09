import { describe, it, expect } from 'vitest';
import { canTransitionOrder, ORDER_STATUS } from '../../src/config/orderStatus';

describe('Order State Machine Integrity', () => {
  it('allows legal sequential transitions', () => {
    expect(canTransitionOrder(ORDER_STATUS.PLACED, ORDER_STATUS.ACCEPTED)).toBe(true);
    expect(canTransitionOrder(ORDER_STATUS.ACCEPTED, ORDER_STATUS.PREPARING)).toBe(true);
    expect(canTransitionOrder(ORDER_STATUS.PREPARING, ORDER_STATUS.READY_FOR_PICKUP)).toBe(true);
    expect(canTransitionOrder(ORDER_STATUS.READY_FOR_PICKUP, ORDER_STATUS.OUT_FOR_DELIVERY)).toBe(true);
    expect(canTransitionOrder(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERED)).toBe(true);
  });

  it('strictly forbids illegal or jumping status transitions', () => {
    // Cannot jump directly from PREPARING to DELIVERED
    expect(canTransitionOrder(ORDER_STATUS.PREPARING, ORDER_STATUS.DELIVERED)).toBe(false);
    // Cannot jump from PLACED directly to OUT_FOR_DELIVERY
    expect(canTransitionOrder(ORDER_STATUS.PLACED, ORDER_STATUS.OUT_FOR_DELIVERY)).toBe(false);
    // Cannot transition backwards
    expect(canTransitionOrder(ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.PREPARING)).toBe(false);
    // Terminal states cannot transition further
    expect(canTransitionOrder(ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED)).toBe(false);
    expect(canTransitionOrder(ORDER_STATUS.CANCELLED, ORDER_STATUS.PREPARING)).toBe(false);
  });
});

