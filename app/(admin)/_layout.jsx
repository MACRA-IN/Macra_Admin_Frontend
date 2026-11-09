import React, { useEffect } from 'react';
import { Slot, useRouter, usePathname } from 'expo-router';
import { useAuth } from '../../src/auth/AuthContext';
import { AdminLayout } from '../../src/components/layout/AdminLayout';

export default function AdminRouteLayout() {
  const { isAuthenticated, user, can } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/(auth)/login');
      return;
    }

    // Role-based route guard
    if (pathname.includes('/finance') && !can('finance', 'view')) {
      router.replace('/forbidden');
    } else if (pathname.includes('/audit-logs') && !can('auditLogs', 'view')) {
      router.replace('/forbidden');
    } else if (pathname.includes('/admin-users') && !can('adminUsers', 'view')) {
      router.replace('/forbidden');
    }
  }, [isAuthenticated, pathname, router, can]);

  if (!isAuthenticated) return null;

  return (
    <AdminLayout>
      <Slot />
    </AdminLayout>
  );
}

