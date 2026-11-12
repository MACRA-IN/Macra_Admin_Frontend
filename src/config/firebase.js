import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, isSupported } from 'firebase/messaging';

/**
 * Macra Ecosystem — Firebase Notification Services Configuration
 * Project: macra-9e48d
 */
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyAG3hxwVcOhF8PscVRzjBHCZ7Z_C9Y6bqk',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'macra-9e48d.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'macra-9e48d',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'macra-9e48d.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '8080797498',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:8080797498:web:27904c92a45834616c2a03',
};

// Singleton App initialization safe across HMR and non-browser testing
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

/**
 * Retrieve Firebase Cloud Messaging instance if supported by the browser
 * @returns {Promise<import('firebase/messaging').Messaging | null>}
 */
export async function getFirebaseMessaging() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return null;
  }

  try {
    const supported = await isSupported();
    if (supported && app) {
      return getMessaging(app);
    }
  } catch (err) {
    console.warn('[Firebase] Messaging not supported in this browser environment:', err);
  }

  return null;
}

