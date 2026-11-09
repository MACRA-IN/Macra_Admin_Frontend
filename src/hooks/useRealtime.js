import { useEffect } from 'react';
import { realtimeClient } from '../realtime/realtimeClient';

/**
 * Hook to subscribe to a realtime channel/event
 * @param {string} eventName - e.g. 'order.status_changed'
 * @param {Function} handler
 */
export function useRealtime(eventName, handler) {
  useEffect(() => {
    if (!eventName || !handler) return;
    const unsubscribe = realtimeClient.subscribe(eventName, handler);
    return () => {
      unsubscribe();
    };
  }, [eventName, handler]);
}

