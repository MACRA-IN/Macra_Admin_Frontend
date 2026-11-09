import { mockAuditLogs } from './mockStore';

const SIMULATED_LATENCY_MS = 250;

export const auditMockService = {
  async getAuditLogs({ action, entityType, search } = {}) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    let filtered = [...mockAuditLogs];
    if (action && action !== 'ALL') {
      filtered = filtered.filter((l) => l.action === action);
    }
    if (entityType && entityType !== 'ALL') {
      filtered = filtered.filter((l) => l.entityType === entityType);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.actorName.toLowerCase().includes(q) ||
          l.entityId.toLowerCase().includes(q) ||
          (l.reason && l.reason.toLowerCase().includes(q))
      );
    }
    return { success: true, data: filtered };
  },
};

