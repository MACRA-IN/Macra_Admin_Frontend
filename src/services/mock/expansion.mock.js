import { mockExpansionRequests, mockAuditLogs } from './mockStore';

const SIMULATED_LATENCY_MS = 250;

export const expansionMockService = {
  async getClusters(cityId = 'ALL') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    let filtered = [...mockExpansionRequests];
    if (cityId && cityId !== 'ALL') {
      filtered = filtered.filter((e) => e.cityId === cityId);
    }
    return { success: true, data: filtered };
  },

  async updateStatus(id, status, reason, serviceableKitchenId, actorName = 'Admin User') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const req = mockExpansionRequests.find((e) => e.id === id);
    if (!req) throw { code: 'EXPANSION_NOT_FOUND', message: 'Expansion request not found' };

    // Guard: Launched requires a linked serviceable kitchen
    if (status === 'LAUNCHED' && !serviceableKitchenId) {
      throw {
        code: 'MISSING_SERVICEABLE_KITCHEN',
        message: 'Cannot advance to LAUNCHED without linking an active cloud kitchen facility.',
      };
    }

    const beforeState = { status: req.status };
    req.status = status;
    if (serviceableKitchenId) req.serviceableKitchenId = serviceableKitchenId;

    mockAuditLogs.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: 'usr_admin',
      actorName,
      role: 'ADMIN',
      action: 'UPDATE_EXPANSION_STATUS',
      entityType: 'EXPANSION',
      entityId: id,
      cityId: req.cityId,
      reason,
      beforeState,
      afterState: { status, serviceableKitchenId },
    });

    return { success: true, data: req };
  },
};

