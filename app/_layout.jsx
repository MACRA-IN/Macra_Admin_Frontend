import React from 'react';
import { Slot } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../src/auth/AuthContext';
import { ToastProvider } from '../src/components/common/Toast';
import { NotificationProvider } from '../src/context/NotificationContext';
import { RealtimeBridge } from '../src/realtime/RealtimeBridge';
import { PwaManager } from '../src/components/pwa/PwaManager';

// Stylesheets
import '../src/styles/tokens.css';
import '../src/styles/reset.css';
import '../src/styles/typography.css';
import '../src/styles/utilities.css';
import '../src/styles/global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <NotificationProvider>
            <RealtimeBridge />
            <Slot />
            <PwaManager appName="Macra Admin" />
          </NotificationProvider>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
