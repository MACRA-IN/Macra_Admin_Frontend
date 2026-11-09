import { mockRaiders, mockOrders } from './mockStore';

const SIMULATED_LATENCY_MS = 250;

export const raidersMockService = {
  async getRaiders(cityId = 'ALL') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    let filtered = [...mockRaiders];
    if (cityId && cityId !== 'ALL') {
      filtered = filtered.filter((r) => r.cityId === cityId);
    }
    return { success: true, data: filtered };
  },

  async getRaiderById(raiderId) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const raider = mockRaiders.find((r) => r.id === raiderId);
    if (!raider) throw { code: 'RAIDER_NOT_FOUND', message: 'Raider not found' };
    return { success: true, data: raider };
  },

  /**
   * Transparent dispatch scoring suggestions for an order
   */
  async getAssignmentSuggestions(orderId) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const order = mockOrders.find((o) => o.id === orderId);
    const availableRaiders = mockRaiders.filter((r) => r.status === 'IDLE' || r.status === 'AT_KITCHEN');

    const suggestions = availableRaiders.map((raider) => {
      // Proximity score
      const distanceKm = +(Math.random() * 2 + 0.5).toFixed(1);
      const proximityScore = Math.max(0, 100 - distanceKm * 20);
      const batteryScore = raider.batteryLevelPercent;
      const freshnessScore = raider.isStaleGps ? 20 : 100;
      const workloadScore = raider.status === 'IDLE' ? 100 : 70;

      // Transparent composite score
      const totalScore = Math.round(
        proximityScore * 0.4 + batteryScore * 0.2 + freshnessScore * 0.2 + workloadScore * 0.2
      );

      return {
        raiderId: raider.id,
        raiderName: raider.name,
        phone: raider.phone,
        status: raider.status,
        distanceKm,
        etaMinutes: Math.round(distanceKm * 4 + 3),
        totalScore,
        scoreBreakdown: {
          proximityScore: Math.round(proximityScore),
          batteryScore,
          freshnessScore,
          workloadScore,
        },
      };
    });

    suggestions.sort((a, b) => b.totalScore - a.totalScore);
    return { success: true, data: suggestions };
  },
};

