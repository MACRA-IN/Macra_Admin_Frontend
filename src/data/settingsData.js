/**
 * Macra Admin — Global Settings & Operational Configuration Dataset
 */
export const mockSettings = {
  general: {
    businessName: 'Macra Cloud Kitchens Inc.',
    contactEmail: 'operations@macra.internal',
    contactPhone: '+91 40 4567 8900',
    address: 'Plot 42, Hitec City Phase 2, Hyderabad 500081, India',
    timezone: 'Asia/Kolkata (IST)',
    currency: 'INR (₹)',
  },
  operational: {
    orderDelayAlertMinutes: 35,
    maxActiveOrdersPerRaider: 2,
    autoDispatchEnabled: true,
    staleGpsThresholdSeconds: 60,
    preparationGracePeriodMinutes: 10,
  },
  finance: {
    defaultGstPercentage: 5,
    baseDeliveryFeePaise: 4000,
    freeDeliveryThresholdPaise: 39900,
    supervisorRefundLimitPaise: 100000, // ₹1,000.00
  },
  notifications: {
    customerSmsEnabled: true,
    pushNotificationsEnabled: true,
    kitchenEmergencyBuzzer: true,
  },
};

