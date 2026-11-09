import { mockKitchens, mockAuditLogs } from './mockStore';

const SIMULATED_LATENCY_MS = 250;

export const kitchensMockService = {
  async getKitchens(cityId = 'ALL') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    let filtered = [...mockKitchens];
    if (cityId && cityId !== 'ALL') {
      filtered = filtered.filter((k) => k.cityId === cityId);
    }
    return { success: true, data: filtered };
  },

  async getKitchenById(kitchenId) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const kitchen = mockKitchens.find((k) => k.id === kitchenId);
    if (!kitchen) throw { code: 'KITCHEN_NOT_FOUND', message: 'Kitchen not found' };

    // Detailed 11 tabs payload
    return {
      success: true,
      data: {
        ...kitchen,
        inventory: [
          { id: 'inv-1', ingredient: 'Organic Paneer', currentKg: 2.8, thresholdKg: 5.0, status: 'LOW' },
          { id: 'inv-2', ingredient: 'Chicken Breast', currentKg: 24.5, thresholdKg: 10.0, status: 'NORMAL' },
          { id: 'inv-3', ingredient: 'Avocado', currentKg: 0.8, thresholdKg: 3.0, status: 'OUT_OF_STOCK' },
          { id: 'inv-4', ingredient: 'Quinoa', currentKg: 18.0, thresholdKg: 8.0, status: 'NORMAL' },
          { id: 'inv-5', ingredient: 'Broccoli', currentKg: 4.2, thresholdKg: 6.0, status: 'LOW' },
        ],
        procurement: [
          { id: 'po-101', supplier: 'FreshFarms Agro Ltd', items: 'Organic Paneer 20kg', totalPaise: 950000, status: 'APPROVED' },
          { id: 'po-102', supplier: 'Poultry Prime Direct', items: 'Chicken Breast 50kg', totalPaise: 1850000, status: 'PENDING' },
        ],
        staff: [
          { id: 'st-1', name: 'Chef Rameshwar Singh', role: 'Head Chef', status: 'ON_DUTY' },
          { id: 'st-2', name: 'Chef Sneha Patel', role: 'Sous Chef', status: 'ON_DUTY' },
          { id: 'st-3', name: 'Kiran Kumar', role: 'Kitchen Associate', status: 'ON_BREAK' },
        ],
        productionBatches: [
          { id: 'bat-01', recipe: 'High-Protein Chicken Bowl', targetPortions: 50, completedPortions: 42, status: 'ACTIVE' },
          { id: 'bat-02', recipe: 'Quinoa Base Mix', targetPortions: 80, completedPortions: 80, status: 'COMPLETED' },
        ],
        wastage: [
          { id: 'wst-01', ingredient: 'Avocado', quantityKg: 1.2, reason: 'Over-ripened', reportedAt: '2026-11-09T10:00:00Z' },
        ],
      },
    };
  },

  async updateKitchenStatus(kitchenId, status, reason, actorName = 'Admin User') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const kitchen = mockKitchens.find((k) => k.id === kitchenId);
    if (!kitchen) throw { code: 'KITCHEN_NOT_FOUND', message: 'Kitchen not found' };

    const beforeState = { status: kitchen.status };
    kitchen.status = status;

    mockAuditLogs.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: 'usr_admin',
      actorName,
      role: 'ADMIN',
      action: 'UPDATE_KITCHEN_STATUS',
      entityType: 'KITCHEN',
      entityId: kitchenId,
      cityId: kitchen.cityId,
      reason,
      beforeState,
      afterState: { status },
    });

    return { success: true, data: kitchen };
  },
};

