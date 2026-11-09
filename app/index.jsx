import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/auth/AuthContext';

export default function Index() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    } else {
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, router]);

  return null;
}
