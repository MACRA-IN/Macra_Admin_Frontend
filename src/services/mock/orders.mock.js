import { mockOrders, mockAuditLogs } from './mockStore';
import { canTransitionOrder } from '../../config/orderStatus';

const SIMULATED_LATENCY_MS = 250;

export const ordersMockService = {
  /**
   * Get filtered, sorted, paginated orders
   */
  async getOrders({ cityId, status, search, page = 1, limit = 10, isDelayed } = {}) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));

    let filtered = [...mockOrders];

    if (cityId && cityId !== 'ALL') {
      filtered = filtered.filter((o) => o.cityId === cityId);
    }

    if (status && status !== 'ALL') {
      filtered = filtered.filter((o) => o.status === status);
    }

    if (isDelayed) {
      filtered = filtered.filter((o) => o.isDelayed);
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.includes(q) ||
          o.deliveryAddress.toLowerCase().includes(q)
      );
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return {
      success: true,
      data: paginated,
      meta: { page, limit, total, totalPages },
    };
  },

  /**
   * Get single order by ID
   */
  async getOrderById(orderId) {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const order = mockOrders.find((o) => o.id === orderId);
    if (!order) {
      throw { code: 'ORDER_NOT_FOUND', message: `Order with ID ${orderId} does not exist.` };
    }
    return { success: true, data: order };
  },

  /**
   * Cancel order with mandatory reason
   */
  async cancelOrder(orderId, reason, actorName = 'Admin User') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const order = mockOrders.find((o) => o.id === orderId);
    if (!order) {
      throw { code: 'ORDER_NOT_FOUND', message: 'Order not found.' };
    }

    if (!canTransitionOrder(order.status, 'CANCELLED')) {
      throw {
        code: 'ILLEGAL_TRANSITION',
        message: `Cannot cancel order in status ${order.status}.`,
      };
    }

    const beforeState = { status: order.status, paymentStatus: order.paymentStatus };
    order.status = 'CANCELLED';
    order.paymentStatus = 'REFUNDED';
    order.timeline.push({
      status: 'CANCELLED',
      timestamp: new Date().toISOString(),
      actor: `${actorName} (Reason: ${reason})`,
    });

    // Write audit log
    mockAuditLogs.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: 'usr_admin',
      actorName,
      role: 'ADMIN',
      action: 'CANCEL_ORDER',
      entityType: 'ORDER',
      entityId: order.id,
      cityId: order.cityId,
      reason,
      beforeState,
      afterState: { status: 'CANCELLED', paymentStatus: 'REFUNDED' },
    });

    return { success: true, data: order };
  },

  /**
   * Reassign kitchen
   */
  async reassignKitchen(orderId, newKitchenId, reason, actorName = 'Admin User') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const order = mockOrders.find((o) => o.id === orderId);
    if (!order) throw { code: 'ORDER_NOT_FOUND', message: 'Order not found.' };

    const beforeState = { kitchenId: order.kitchenId };
    order.kitchenId = newKitchenId;
    order.timeline.push({
      status: order.status,
      timestamp: new Date().toISOString(),
      actor: `Reassigned to kitchen ${newKitchenId} by ${actorName}`,
      notes: reason,
    });

    mockAuditLogs.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: 'usr_admin',
      actorName,
      role: 'ADMIN',
      action: 'REASSIGN_KITCHEN',
      entityType: 'ORDER',
      entityId: order.id,
      cityId: order.cityId,
      reason,
      beforeState,
      afterState: { kitchenId: newKitchenId },
    });

    return { success: true, data: order };
  },

  /**
   * Reassign raider
   */
  async reassignRaider(orderId, newRaiderId, reason, actorName = 'Admin User') {
    await new Promise((r) => setTimeout(r, SIMULATED_LATENCY_MS));
    const order = mockOrders.find((o) => o.id === orderId);
    if (!order) throw { code: 'ORDER_NOT_FOUND', message: 'Order not found.' };

    const beforeState = { raiderId: order.raiderId };
    order.raiderId = newRaiderId;
    order.timeline.push({
      status: order.status,
      timestamp: new Date().toISOString(),
      actor: `Dispatched to raider ${newRaiderId} by ${actorName}`,
      notes: reason,
    });

    mockAuditLogs.unshift({
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: 'usr_admin',
      actorName,
      role: 'ADMIN',
      action: 'REASSIGN_RAIDER',
      entityType: 'ORDER',
      entityId: order.id,
      cityId: order.cityId,
      reason,
      beforeState,
      afterState: { raiderId: newRaiderId },
    });

    return { success: true, data: order };
  },
};

