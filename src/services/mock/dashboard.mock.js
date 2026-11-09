import { mockOrders, mockKitchens, mockRaiders, mockDishes } from './mockStore';

const SIMULATED_LATENCY_MS = 250;

export const dashboardMockService = {
  async getMetrics(cityId = 'ALL') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));

    let orders = [...mockOrders];
    let kitchens = [...mockKitchens];
    let raiders = [...mockRaiders];

    if (cityId && cityId !== 'ALL') {
      orders = orders.filter((o) => o.cityId === cityId);
      kitchens = kitchens.filter((k) => k.cityId === cityId);
      raiders = raiders.filter((r) => r.cityId === cityId);
    }

    const totalRevenuePaise = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const completedOrders = orders.filter((o) => o.status === 'DELIVERED').length;
    const activeKitchens = kitchens.filter((k) => k.status === 'OPEN' || k.status === 'BUSY').length;
    const onlineRaiders = raiders.filter((r) => r.status !== 'OFFLINE').length;
    const delayedOrders = orders.filter((o) => o.isDelayed).length;

    return {
      success: true,
      data: {
        totalRevenuePaise,
        totalOrdersCount: orders.length,
        averageOrderValuePaise: orders.length ? Math.round(totalRevenuePaise / orders.length) : 0,
        activeKitchensCount: activeKitchens,
        totalKitchensCount: kitchens.length,
        onlineRaidersCount: onlineRaiders,
        totalRaidersCount: raiders.length,
        delayedOrdersCount: delayedOrders,
        onTimeDeliveryRate: 94.6,
        openTicketsCount: 2,
        expansionRequestsCount: 5,
        trendingDishes: mockDishes.slice(0, 4).map((d, index) => ({
          ...d,
          unitsSold: 84 - index * 16,
          revenueSharePaise: (84 - index * 16) * d.basePrice,
        })),
        revenueTrend: [
          { name: 'Mon', revenue: 142000, orders: 42 },
          { name: 'Tue', revenue: 168000, orders: 51 },
          { name: 'Wed', revenue: 185000, orders: 55 },
          { name: 'Thu', revenue: 210000, orders: 63 },
          { name: 'Fri', revenue: 265000, orders: 79 },
          { name: 'Sat', revenue: 312000, orders: 94 },
          { name: 'Sun', revenue: 345000, orders: 104 },
        ],
        statusFunnel: [
          { status: 'Placed', count: orders.filter((o) => o.status === 'PLACED').length },
          { status: 'Preparing', count: orders.filter((o) => o.status === 'PREPARING').length },
          { status: 'Out for Delivery', count: orders.filter((o) => o.status === 'OUT_FOR_DELIVERY').length },
          { status: 'Delivered', count: completedOrders },
          { status: 'Cancelled', count: orders.filter((o) => o.status === 'CANCELLED').length },
        ],
      },
    };
  },
};

