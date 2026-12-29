import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/common/Toast';
import { useNotifications } from '../context/NotificationContext';
import { realtimeClient } from './realtimeClient';

// Queries whose data changes when an order changes.
const ORDER_QUERY_KEYS = [
  'dashboardMetrics',
  'recentOrders',
  'ordersList',
  'orderDetail',
  'kitchensList',
  'kitchenDetail',
  'customerOrders',
  'customersList',
  'customerDetail',
  'financeTransactions',
  'financeReconciliation',
  'reconciliationSummary',
  'codSummary',
  'codCollections',
  'liveRaiders',
  'raidersList',
  'raidersRoster',
  'analyticsData',
];

/**
 * Keeps the admin console live: connects the realtime socket while signed in and refreshes the
 * affected React Query data on every order event (bursts are coalesced into one refresh).
 */
export function RealtimeBridge() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const { pushNotification } = useNotifications();
  const timer = useRef(null);

  useEffect(() => {
    if (!user) {
      realtimeClient.disconnect();
      return undefined;
    }
    realtimeClient.connect();

    const refresh = () => {
      if (timer.current) return;
      timer.current = setTimeout(() => {
        timer.current = null;
        ORDER_QUERY_KEYS.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
      }, 500);
    };
    const offChange = realtimeClient.subscribe('order.status_changed', refresh);
    const offConnect = realtimeClient.subscribe('connection', (state) => {
      if (state?.connected) refresh(); // catch up after a reconnect
    });
    const seenEvents = new Set();
    const once = (key) => {
      if (!key) return true;
      if (seenEvents.has(key)) return false;
      seenEvents.add(key);
      if (seenEvents.size > 200) {
        const first = seenEvents.values().next().value;
        seenEvents.delete(first);
      }
      return true;
    };
    const pushNewOrder = (payload) => {
      if (!payload?.orderCode || payload.status === 'PENDING_PAYMENT') return;
      if (!once(`new-order:${payload.orderCode}`)) return;
      pushNotification(
        `New order #${payload.orderCode}`,
        payload.totalAmount != null
          ? `${payload.storeName || 'Kitchen'} · ₹${payload.totalAmount}`
          : `Order placed at ${payload.storeName || 'kitchen'}`,
        'info'
      );
    };
    const offCreated = realtimeClient.subscribe('order:created', (payload) => {
      pushNewOrder(payload);
    });
    const offPaid = realtimeClient.subscribe('order:paid', (payload) => {
      if (payload?.status === 'CONFIRMED') {
        pushNewOrder(payload);
        if (once(`toast-confirmed:${payload.orderCode}`)) {
          addToast?.({ type: 'info', title: 'Order confirmed', message: `Order ${payload.orderCode} confirmed.`, duration: 5000 });
        }
      }
    });
    const offReady = realtimeClient.subscribe('order:ready', (payload) => {
      if (payload?.orderCode && once(`ready:${payload.orderCode}`)) {
        pushNotification(
          `Order #${payload.orderCode} ready`,
          `${payload.storeName || 'Kitchen'} marked order ready for rider pickup`,
          'success'
        );
      }
    });
    const offCancelled = realtimeClient.subscribe('order:cancelled', (payload) => {
      if (payload?.orderCode && once(`cancelled:${payload.orderCode}`)) {
        pushNotification(
          `Order #${payload.orderCode} cancelled`,
          payload.reason || 'Order was cancelled',
          'warning'
        );
      }
    });

    return () => {
      offChange();
      offConnect();
      offCreated();
      offPaid();
      offReady();
      offCancelled();
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      realtimeClient.disconnect();
    };
  }, [user, queryClient, addToast, pushNotification]);

  return null;
}
