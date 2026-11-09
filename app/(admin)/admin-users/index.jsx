import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { ROLES, ROLE_LABELS } from '../../../src/config/roles';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ShieldCheck, Plus, UserX, UserCheck, KeyRound } from 'lucide-react';
import { useToast } from '../../../src/components/common/Toast';

const MOCK_ADMINS = [
  {
    id: 'usr-1',
    name: 'Priya Sharma',
    email: 'priya.sharma@macra.in',
    role: ROLES.SUPER_ADMIN,
    cityScope: 'All Cities',
    isActive: true,
    lastLoginAt: '2026-11-09T14:40:00Z',
  },
  {
    id: 'usr-2',
    name: 'Vikram Seth',
    email: 'vikram.seth@macra.in',
    role: ROLES.OPERATIONS_MANAGER,
    cityScope: 'Hyderabad',
    isActive: true,
    lastLoginAt: '2026-11-09T13:20:00Z',
  },
  {
    id: 'usr-3',
    name: 'Rohan Joshi',
    email: 'rohan.joshi@macra.in',
    role: ROLES.FINANCE_MANAGER,
    cityScope: 'All Cities',
    isActive: true,
    lastLoginAt: '2026-11-08T18:00:00Z',
  },
  {
    id: 'usr-4',
    name: 'Ananya Roy',
    email: 'ananya.roy@macra.in',
    role: ROLES.SUPPORT_MANAGER,
    cityScope: 'Hyderabad & Bengaluru',
    isActive: true,
    lastLoginAt: '2026-11-09T10:15:00Z',
  },
];

export default function AdminUsersPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [admins, setAdmins] = useState(MOCK_ADMINS);

  const handleRevokeSession = (admin) => {
    addToast({
      type: 'warning',
      title: 'Session Revoked',
      message: `All active JWT refresh tokens revoked for ${admin.name}. Immediate logout enforced.`,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Admin Users & Role Permissions
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Provision team accounts, configure city scoping, and edit granular module permissions.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus size={16} />}
          onClick={() => router.push('/admin-users/new')}
        >
          Add Admin User
        </Button>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>USER NAME</th>
              <th style={{ padding: '12px 16px' }}>EMAIL</th>
              <th style={{ padding: '12px 16px' }}>ROLE</th>
              <th style={{ padding: '12px 16px' }}>AUTHORIZED CITY SCOPE</th>
              <th style={{ padding: '12px 16px' }}>LAST LOGIN</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((adm) => (
              <tr key={adm.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>{adm.name}</td>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{adm.email}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--pink-700)' }}>
                    {ROLE_LABELS[adm.role]}
                  </span>
                </td>
                <td style={{ padding: '12px 16px' }}>{adm.cityScope}</td>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>
                  {formatDate(adm.lastLoginAt, 'short')}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <StatusBadge variant={adm.isActive ? 'success' : 'danger'}>
                    {adm.isActive ? 'Active' : 'Suspended'}
                  </StatusBadge>
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => router.push(`/admin-users/${adm.id}`)}
                    >
                      Permissions
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      title="Revoke active sessions"
                      onClick={() => handleRevokeSession(adm)}
                    >
                      <KeyRound size={15} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

