import { mockPricingRules } from '../../data/pricingData';
import { mockCoupons } from '../../data/couponsData';

/**
 * Pricing & Coupons Mock Service
 */
export const pricingMockService = {
  async getPricingRules({ cityId, search } = {}) {
    await new Promise((r) => setTimeout(r, 100));
    let result = [...mockPricingRules];

    if (cityId && cityId !== 'ALL') {
      result = result.filter((p) => p.cityId === cityId || p.cityId === 'ALL');
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.dishName.toLowerCase().includes(q));
    }

    return { data: result, total: result.length };
  },

  async addPricingRule(rule) {
    await new Promise((r) => setTimeout(r, 150));
    const newRule = {
      ...rule,
      id: `pr-${Date.now().toString().slice(-4)}`,
      status: 'ACTIVE',
    };
    mockPricingRules.unshift(newRule);
    return { data: newRule };
  },

  async updatePricingRuleStatus(id, status) {
    await new Promise((r) => setTimeout(r, 120));
    const rule = mockPricingRules.find((p) => p.id === id);
    if (!rule) throw new Error('Price rule not found');
    rule.status = status;
    return { data: rule };
  },

  async getCoupons({ search, active } = {}) {
    await new Promise((r) => setTimeout(r, 100));
    let result = [...mockCoupons];

    if (active !== undefined && active !== 'ALL') {
      const isActive = active === 'true' || active === true;
      result = result.filter((c) => c.active === isActive);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((c) => c.code.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
    }

    return { data: result, total: result.length };
  },

  async createCoupon(coupon) {
    await new Promise((r) => setTimeout(r, 200));
    const newCoupon = {
      ...coupon,
      id: `cpn-${Date.now().toString().slice(-4)}`,
      usedCount: 0,
      active: true,
    };
    mockCoupons.unshift(newCoupon);
    return { data: newCoupon };
  },

  async updateCouponStatus(id, active) {
    await new Promise((r) => setTimeout(r, 150));
    const coupon = mockCoupons.find((c) => c.id === id);
    if (!coupon) throw new Error('Coupon not found');
    coupon.active = active;
    return { data: coupon };
  },

  async validateCoupon({ code, cartTotalPaise = 0 }) {
    await new Promise((r) => setTimeout(r, 150));
    const coupon = mockCoupons.find((c) => c.code.toUpperCase() === code?.toUpperCase() && c.active);

    if (!coupon) {
      return { valid: false, message: 'Invalid or expired coupon code.' };
    }

    if (cartTotalPaise < coupon.minOrderPaise) {
      return {
        valid: false,
        message: `Minimum order of ₹${(coupon.minOrderPaise / 100).toFixed(2)} required for ${coupon.code}.`,
      };
    }

    let discountPaise = 0;
    if (coupon.type === 'PERCENTAGE') {
      discountPaise = Math.round((cartTotalPaise * coupon.value) / 100);
      if (coupon.maxDiscountPaise && discountPaise > coupon.maxDiscountPaise) {
        discountPaise = coupon.maxDiscountPaise;
      }
    } else if (coupon.type === 'FLAT' || coupon.type === 'DELIVERY') {
      discountPaise = coupon.value;
    }

    return {
      valid: true,
      discountPaise,
      coupon,
      message: `Coupon ${coupon.code} applied successfully!`,
    };
  },
};

