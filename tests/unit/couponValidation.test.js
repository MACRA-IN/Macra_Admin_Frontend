import { describe, it, expect } from 'vitest';
import { pricingMockService } from '../../src/services/mock/pricing.mock';

describe('Pricing & Coupon Validation Engine', () => {
  it('applies percentage discount with cap', async () => {
    // WELCOME50: 50% off, min 29900 paise, max 15000 paise
    const res = await pricingMockService.validateCoupon({
      code: 'WELCOME50',
      cartTotalPaise: 40000, // ₹400.00
    });

    expect(res.valid).toBe(true);
    // 50% of 40000 is 20000, capped at 15000 paise
    expect(res.discountPaise).toBe(15000);
  });

  it('rejects coupon when below minimum order threshold', async () => {
    const res = await pricingMockService.validateCoupon({
      code: 'WELCOME50',
      cartTotalPaise: 15000, // ₹150.00 (below 29900)
    });

    expect(res.valid).toBe(false);
    expect(res.message).toContain('Minimum order');
  });

  it('rejects unknown or invalid coupon code', async () => {
    const res = await pricingMockService.validateCoupon({
      code: 'INVALIDCODE999',
      cartTotalPaise: 50000,
    });

    expect(res.valid).toBe(false);
    expect(res.message).toContain('Invalid or expired');
  });
});

