/**
 * Macra Admin — Executive Dashboard Metrics & Revenue Series
 */
export const mockDashboardMetrics = {
  totalOrdersCount: 1428,
  todayOrdersCount: 68,
  completedOrdersCount: 54,
  pendingOrdersCount: 11,
  cancelledOrdersCount: 3,
  grossSalesPaise: 29415500, // ₹2,94,155.00
  netRevenuePaise: 27944700,
  averageOrderValuePaise: 58831,
  activeKitchensCount: 5,
  totalKitchensCount: 6,
  onlineRaidersCount: 6,
  totalRaidersCount: 7,
  onTimeDeliveryRate: 94.6,
  openTicketsCount: 2,
  expansionRequestsCount: 5,
  delayedDeliveriesCount: 1,

  revenueTrend: [
    { name: 'Mon', revenue: 14200000, orders: 48 },
    { name: 'Tue', revenue: 16800000, orders: 56 },
    { name: 'Wed', revenue: 19400000, orders: 62 },
    { name: 'Thu', revenue: 21500000, orders: 74 },
    { name: 'Fri', revenue: 28900000, orders: 98 },
    { name: 'Sat', revenue: 34200000, orders: 118 },
    { name: 'Sun', revenue: 38600000, orders: 132 },
  ],

  orderFunnel: [
    { name: 'Placed', count: 68, fill: '#FF9CC8' },
    { name: 'Preparing', count: 62, fill: '#FF5FA3' },
    { name: 'Out for Delivery', count: 58, fill: '#FF2B85' },
    { name: 'Delivered', count: 54, fill: '#E01572' },
    { name: 'Cancelled', count: 3, fill: '#DC2626' },
  ],
};

