import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { firebaseNotificationService } from '../services/notifications/firebaseNotifications';
import { campaignsApiService } from '../services/api/people.api';
import { useToast } from '../components/common/Toast';

const NotificationContext = createContext(null);

let adminAudioCtx = null;

function unlockAdminAudio() {
  if (typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!adminAudioCtx) adminAudioCtx = new Ctx();
    if (adminAudioCtx.state === 'suspended') adminAudioCtx.resume().catch(() => {});
  } catch {}
}

function playAdminAlertChime() {
  if (typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!adminAudioCtx) adminAudioCtx = new Ctx();
    if (adminAudioCtx.state === 'suspended') adminAudioCtx.resume().catch(() => {});
    const now = adminAudioCtx.currentTime;
    [
      [880, 0, 0.12],
      [1174.66, 0.14, 0.22],
    ].forEach(([freq, offset, dur]) => {
      const osc = adminAudioCtx.createOscillator();
      const gain = adminAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.12, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(gain);
      gain.connect(adminAudioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    });
  } catch {}
}

export function NotificationProvider({ children }) {
  const { addToast } = useToast();
  const [permission, setPermission] = useState('default');
  const [fcmToken, setFcmToken] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isRequesting, setIsRequesting] = useState(false);

  // Initialize on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    window.addEventListener('pointerdown', unlockAdminAudio, { once: true });
    window.addEventListener('keydown', unlockAdminAudio, { once: true });
    if ('Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission().then(setPermission).catch(() => {});
    }

    setPermission(firebaseNotificationService.getPermissionStatus());
    setFcmToken(firebaseNotificationService.getCachedToken());
    setNotifications(firebaseNotificationService.getStoredNotifications());

    // Bind foreground FCM subscriber
    let cancelled = false;
    let unsubscribe = null;
    firebaseNotificationService.subscribeForeground((notif) => {
      setNotifications((prev) => [notif, ...prev]);
      addToast({
        type: 'info',
        title: notif.title,
        message: notif.body,
        duration: 6000,
      });
    }).then((unsub) => {
      if (cancelled && typeof unsub === 'function') {
        unsub();
      } else {
        unsubscribe = unsub;
      }
    });

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', unlockAdminAudio);
      window.removeEventListener('keydown', unlockAdminAudio);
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

  const sendTestNotification = useCallback(async (title, body, options = {}) => {
    const resolvedTitle = title || 'FCM Ops Dispatch Test';
    const resolvedBody = body || 'Live operational push notification dispatched via Macra.';
    const target = options?.target || 'ALL';
    const alert = firebaseNotificationService.dispatchTestAlert(resolvedTitle, resolvedBody);
    setNotifications((prev) => [alert, ...prev]);
    addToast({
      type: 'info',
      title: alert.title,
      message: alert.body,
      durationMs: 4000,
    });
    try {
      const result = await campaignsApiService.sendTestPush({
        title: resolvedTitle,
        body: resolvedBody,
        target,
      });
      addToast({
        type: 'success',
        title: 'Test alert dispatched to mobile & apps',
        message:
          target === 'KITCHEN'
            ? 'Kitchen alert emitted to active kitchen terminals.'
            : `Targeted ${result?.targeted ?? 0} customers (${result?.sent ?? 0} device push · live mobile alerts sent).`,
        durationMs: 5000,
      });
    } catch (err) {
      addToast({
        type: 'warning',
        title: 'Browser preview shown (backend push skipped)',
        message: err?.message || 'Sign in as admin to push to mobile devices.',
        durationMs: 5000,
      });
    }
    return alert;
  }, [addToast]);

  const pushNotification = useCallback((title, body, type = 'info') => {
    const alert = firebaseNotificationService.dispatchTestAlert(title, body);
    setNotifications((prev) => [alert, ...prev]);
    playAdminAlertChime();
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
      try {
        new window.Notification(alert.title, { body: alert.body, icon: '/icons/icon-192.png' });
      } catch {}
    }
    addToast({
      type,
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
        pushNotification,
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

