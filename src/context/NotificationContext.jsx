import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { firebaseNotificationService } from '../services/notifications/firebaseNotifications';
import { useToast } from '../components/common/Toast';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { addToast } = useToast();
  const [permission, setPermission] = useState('default');
  const [fcmToken, setFcmToken] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isRequesting, setIsRequesting] = useState(false);

  // Initialize on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    setPermission(firebaseNotificationService.getPermissionStatus());
    setFcmToken(firebaseNotificationService.getCachedToken());
    setNotifications(firebaseNotificationService.getStoredNotifications());

    // Bind foreground FCM subscriber
    let unsubscribe = null;
    firebaseNotificationService.subscribeForeground((notif) => {
      setNotifications((prev) => [notif, ...prev]);
      addToast({
        type: 'info',
        title: notif.title,
        message: notif.body,
        durationMs: 6000,
      });
    }).then((unsub) => {
      unsubscribe = unsub;
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [addToast]);

  const requestPermission = useCallback(async () => {
    setIsRequesting(true);
    try {
      const res = await firebaseNotificationService.requestPermission();
      setPermission(res.permission);
      if (res.success && res.token) {
        setFcmToken(res.token);
        addToast({
          type: 'success',
          title: 'Push Notifications Active',
          message: 'Device subscribed to Firebase Cloud Messaging (macra-9e48d).',
        });
      } else {
        addToast({
          type: 'warning',
          title: 'Notifications Blocked',
          message: res.error || 'Please allow notifications in browser site settings.',
        });
      }
      return res;
    } finally {
      setIsRequesting(false);
    }
  }, [addToast]);

  const sendTestNotification = useCallback((title, body) => {
    const alert = firebaseNotificationService.dispatchTestAlert(
      title || 'FCM Ops Dispatch Test',
      body || 'Live operational push notification dispatched via Firebase Cloud Messaging.'
    );
    setNotifications((prev) => [alert, ...prev]);
    addToast({
      type: 'info',
      title: alert.title,
      message: alert.body,
      durationMs: 5000,
    });
    return alert;
  }, [addToast]);

  const markAllAsRead = useCallback(() => {
    const updated = firebaseNotificationService.markAllAsRead();
    setNotifications(updated);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        permission,
        fcmToken,
        notifications,
        unreadCount,
        isRequesting,
        requestPermission,
        sendTestNotification,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

