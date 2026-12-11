// MAP TO BACKEND STATE MACHINE
export const ORDER_STATUS = {
  PLACED: 'PLACED',
  ACCEPTED: 'ACCEPTED',
  PREPARING: 'PREPARING',
  READY_FOR_PICKUP: 'READY_FOR_PICKUP',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  // Rider could not deliver (cash on delivery is then not collected). Terminal.
  DELIVERY_FAILED: 'DELIVERY_FAILED',
};

export const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.PLACED]: 'Placed',
  [ORDER_STATUS.ACCEPTED]: 'Accepted',
  [ORDER_STATUS.PREPARING]: 'Preparing',
  [ORDER_STATUS.READY_FOR_PICKUP]: 'Ready for Pickup',
  [ORDER_STATUS.OUT_FOR_DELIVERY]: 'Out for Delivery',
  [ORDER_STATUS.DELIVERED]: 'Delivered',
  [ORDER_STATUS.CANCELLED]: 'Cancelled',
  [ORDER_STATUS.DELIVERY_FAILED]: 'Delivery Failed',
};

export const ORDER_STATUS_VARIANTS = {
  [ORDER_STATUS.PLACED]: 'info',
  [ORDER_STATUS.ACCEPTED]: 'info',
  [ORDER_STATUS.PREPARING]: 'warning',
  [ORDER_STATUS.READY_FOR_PICKUP]: 'warning',
  [ORDER_STATUS.OUT_FOR_DELIVERY]: 'primary',
  [ORDER_STATUS.DELIVERED]: 'success',
  [ORDER_STATUS.CANCELLED]: 'danger',
  [ORDER_STATUS.DELIVERY_FAILED]: 'danger',
};

// Strict state transition map to enforce data integrity
export const ALLOWED_ORDER_TRANSITIONS = {
  [ORDER_STATUS.PLACED]: [ORDER_STATUS.ACCEPTED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.ACCEPTED]: [ORDER_STATUS.PREPARING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PREPARING]: [ORDER_STATUS.READY_FOR_PICKUP, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.READY_FOR_PICKUP]: [ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.OUT_FOR_DELIVERY]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.DELIVERED]: [], // Terminal state
  [ORDER_STATUS.CANCELLED]: [], // Terminal state
  [ORDER_STATUS.DELIVERY_FAILED]: [], // Terminal state
};

/**
 * Checks if a proposed status transition is permissible
 * @param {string} currentStatus
 * @param {string} nextStatus
 * @returns {boolean}
 */
export function canTransitionOrder(currentStatus, nextStatus) {
  const allowed = ALLOWED_ORDER_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
}

