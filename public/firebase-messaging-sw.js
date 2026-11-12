/* eslint-disable no-restricted-globals */
// Firebase Cloud Messaging Service Worker for Macra Admin Module

importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyAG3hxwVcOhF8PscVRzjBHCZ7Z_C9Y6bqk',
  authDomain: 'macra-9e48d.firebaseapp.com',
  projectId: 'macra-9e48d',
  storageBucket: 'macra-9e48d.firebasestorage.app',
  messagingSenderId: '8080797498',
  appId: '1:8080797498:web:27904c92a45834616c2a03',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message:', payload);

  const title = payload.notification?.title || payload.data?.title || 'Macra Cloud Kitchens Alert';
  const options = {
    body: payload.notification?.body || payload.data?.body || 'New operational dispatch alert.',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: payload.data?.tag || 'macra-ops-alert',
    data: payload.data || {},
  };

  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

