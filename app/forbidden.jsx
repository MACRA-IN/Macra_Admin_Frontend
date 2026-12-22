import React from 'react';
import { useRouter } from 'expo-router';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '../src/components/common/Button';

export default function ForbiddenPage() {
  const router = useRouter();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'var(--color-snow)',
        padding: '24px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: 'var(--danger-bg)',
          color: 'var(--danger)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '24px',
        }}
      >
        <ShieldAlert size={36} />
      </div>

      <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-strong)', marginBottom: '8px' }}>
        403 - Access Prohibited
      </h1>

      <p style={{ fontSize: '15px', color: 'var(--text-muted)', maxWidth: '460px', lineHeight: '1.6', marginBottom: '20px' }}>
        This application is exclusively available to authorized Macra team members. Please contact the Macra team for assistance with account access.
      </p>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button
          variant="outline"
          leftIcon={<ArrowLeft size={16} />}
          onClick={() => router.back()}
        >
          Go Back
        </Button>
        <Button variant="primary" onClick={() => router.replace('/dashboard')}>
          Return to Dashboard
        </Button>
        <a
          href="mailto:support@macrafood.in?subject=Macra%20Admin%20Access%20Support"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0 16px',
            height: '40px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            color: 'var(--pink-700, #C91666)',
            fontSize: '14px',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Contact Macra: support@macrafood.in
        </a>
      </div>
    </div>
  );
}

