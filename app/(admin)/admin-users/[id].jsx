import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../../../src/components/common/Button';
import { NotConnectedNotice } from '../../../src/components/common/NotConnectedNotice';
import { ArrowLeft } from 'lucide-react';

const MODULES = [
  'dashboard',
  'orders',
  'catalog',
  'pricing',
  'analytics',
  'kitchens',
  'raiders',
  'customers',
  'expansion',
  'finance',
  'support',
  'notifications',
  'adminUsers',
  'auditLogs',
  'settings',
];

const ACTIONS = ['view', 'create', 'edit', 'approve', 'publish', 'refund', 'export', 'delete'];

export default function UserPermissionsPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [matrix] = useState({});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Granular Permission Matrix Editor
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Configure explicit module x action authorizations for account #{id}.
            </p>
          </div>
        </div>
      </div>

      <NotConnectedNotice
        feature="Per-account permission overrides"
        detail="Admin permissions are enforced server-side by role (SUPER_ADMIN / ORGANIZATION_ADMIN). Per-account matrix editing is not connected to a backend endpoint yet."
      />

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', backgroundColor: 'var(--surface-alt)' }}>
              <th style={{ padding: '12px 16px', fontWeight: 700 }}>MODULE</th>
              {ACTIONS.map((action) => (
                <th key={action} style={{ padding: '12px 10px', textAlign: 'center', fontWeight: 700, textTransform: 'uppercase', fontSize: '11px', color: 'var(--text-muted)' }}>
                  {action}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MODULES.map((mod) => (
              <tr key={mod} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600, textTransform: 'capitalize' }}>
                  {mod.replace(/([A-Z])/g, ' $1')}
                </td>
                {ACTIONS.map((act) => {
                  const isChecked = matrix[mod]?.includes(act);
                  return (
                    <td key={act} style={{ padding: '12px 10px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={!!isChecked}
                        disabled
                        style={{ width: '16px', height: '16px', accentColor: 'var(--pink-500)' }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

