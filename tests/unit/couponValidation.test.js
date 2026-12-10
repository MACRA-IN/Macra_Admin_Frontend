import { describe, it, expect, vi, afterEach } from 'vitest';
import { apiClient } from '../../src/services/client';
import { pricingApiService } from '../../src/services/api/people.api';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Pricing & Coupon Validation API Service', () => {
  it('posts coupon validation payload and returns server discount', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValue({
      data: { valid: true, discountPaise: 15000, message: 'Applied' },
    });

    const res = await pricingApiService.validateCoupon({
      code: 'WELCOME50',
      cartTotalPaise: 40000,
      priorOrders: 0,
      deliveryFeePaise: 0,
    });

    expect(postSpy).toHaveBeenCalledWith('/coupons/test', {
      code: 'WELCOME50',
      cartTotalPaise: 40000,
      priorOrders: 0,
      deliveryFeePaise: 0,
    });
    expect(res.valid).toBe(true);
    expect(res.discountPaise).toBe(15000);
  });

  it('returns invalid state when server rejects below minimum threshold', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({
      data: { valid: false, discountPaise: 0, message: 'Minimum order amount not met' },
    });

    const res = await pricingApiService.validateCoupon({
      code: 'WELCOME50',
      cartTotalPaise: 15000,
    });

    expect(res.valid).toBe(false);
    expect(res.message).toContain('Minimum order');
  });

  it('returns invalid state for unknown coupon code', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValue({
      data: { valid: false, discountPaise: 0, message: 'Invalid or expired coupon' },
    });

    const res = await pricingApiService.validateCoupon({
      code: 'INVALIDCODE999',
      cartTotalPaise: 50000,
    });

    expect(res.valid).toBe(false);
    expect(res.message).toContain('Invalid or expired');
  });
});
