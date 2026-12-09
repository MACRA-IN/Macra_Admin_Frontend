import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/common/Toast';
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
  'financeTransactions',
  'financeReconciliation',
  'reconciliationSummary',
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
    const offPaid = realtimeClient.subscribe('order:paid', (payload) => {
      if (payload?.status === 'CONFIRMED') {
        addToast?.({ type: 'info', title: 'New order', message: `Order ${payload.orderCode} was paid.`, duration: 5000 });
      }
    });

    return () => {
      offChange();
      offConnect();
      offPaid();
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      realtimeClient.disconnect();
    };
  }, [user, queryClient, addToast]);

  return null;
}
