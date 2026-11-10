/**
 * Macra Admin — Coupons & Discounts Dataset
 */
export const mockCoupons = [
  {
    id: 'cpn-01',
    code: 'WELCOME50',
    type: 'PERCENTAGE',
    value: 50,
    minOrderPaise: 29900, // ₹299.00
    maxDiscountPaise: 15000, // ₹150.00
    usageLimit: 1000,
    usedCount: 412,
    active: true,
    startDate: '2026-01-01',
    expiryDate: '2026-12-31',
    description: '50% off on first healthy macro bowl order above ₹299.',
  },
  {
    id: 'cpn-02',
    code: 'MACRAFIT',
    type: 'FLAT',
    value: 10000, // ₹100.00
    minOrderPaise: 49900,
    maxDiscountPaise: 10000,
    usageLimit: 500,
    usedCount: 189,
    active: true,
    startDate: '2026-02-01',
    expiryDate: '2026-06-30',
    description: 'Flat ₹100 off on high-protein power orders above ₹499.',
  },
  {
    id: 'cpn-03',
    code: 'FREESHIP',
    type: 'DELIVERY',
    value: 4000, // Free delivery
    minOrderPaise: 39900,
    maxDiscountPaise: 4000,
    usageLimit: 2000,
    usedCount: 843,
    active: true,
    startDate: '2026-01-15',
    expiryDate: '2026-08-31',
    description: 'Zero delivery fee for healthy bowl combinations above ₹399.',
  },
  {
    id: 'cpn-04',
    code: 'KETO20',
    type: 'PERCENTAGE',
    value: 20,
    minOrderPaise: 34900,
    maxDiscountPaise: 10000,
    usageLimit: 300,
    usedCount: 78,
    active: true,
    startDate: '2026-03-01',
    expiryDate: '2026-04-30',
    description: '20% discount on all keto crunch and organic avocado salads.',
  },
];

