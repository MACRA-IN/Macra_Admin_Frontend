import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminUsersService } from '../../../src/services';
import { ROLES, ROLE_LABELS } from '../../../src/config/roles';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Input } from '../../../src/components/forms/Input';
import { Select } from '../../../src/components/forms/Select';
import { Modal } from '../../../src/components/common/Modal';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { FilterBar } from '../../../src/components/common/FilterBar';
import { ShieldCheck, Plus, UserX, UserCheck, KeyRound, Lock } from 'lucide-react';
import { useToast } from '../../../src/components/common/Toast';
import { IS_MOCK } from '../../../src/config/api';

export default function AdminUsersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [roleFilter, setRoleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Admin Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('OPERATIONS_MANAGER');
  const [newCity, setNewCity] = useState('hyd-01');
  const [newPhone, setNewPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminUsersList', roleFilter, search],
    queryFn: () => adminUsersService.getAdminUsers({ role: roleFilter, search }),
  });

  const admins = data?.data || [];

  const addAdminMutation = useMutation({
    mutationFn: (data) => adminUsersService.createAdminUser(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['adminUsersList']);
      addToast({
        type: 'success',
        title: 'Admin Created',
        message: `Account created for ${res.data.name} with ${ROLE_LABELS[res.data.role]}.`,
      });
      setIsAddModalOpen(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewPassword('');
    },
    onError: (err) => addToast({ type: 'error', title: 'Could not create admin', message: err?.message || 'Request failed.' }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => adminUsersService.updateUserStatus(id, status),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['adminUsersList']);
      addToast({
        type: 'info',
        title: 'Status Updated',
        message: `Account status updated to ${res.data.status}.`,
      });
    },
  });

  const handleCreateAdmin = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    addAdminMutation.mutate({
      name: newName,
      email: newEmail,
      role: newRole,
      assignedCities: [newCity],
      ...(IS_MOCK ? {} : { phone: newPhone.trim() || undefined, password: newPassword }),
    });
  };

  const handleRevokeSession = (admin) => {
    if (!IS_MOCK) {
      // Deactivating revokes every refresh token server-side; reactivating restores access.
      toggleStatusMutation.mutate({ id: admin.id, status: admin.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' });
      return;
    }
    addToast({
      type: 'warning',
      title: 'Session Revoked',
      message: `All active JWT refresh tokens revoked for ${admin.name}. Immediate logout enforced.`,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <PageHeader
        title="Admin users & roles"
        subtitle="Manage administrator accounts, assign city-scoped operational roles, and enforce RBAC rules"
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus size={15} />}
            onClick={() => setIsAddModalOpen(true)}
          >
            Add admin
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search admin by name or email..."
        totalCount={admins.length}
        filters={
          <div style={{ display: 'flex', gap: '6px' }}>
            {['ALL', ROLES.SUPER_ADMIN, ROLES.OPERATIONS_MANAGER, ROLES.FINANCE_MANAGER, ROLES.SUPPORT_MANAGER].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm, 6px)',
                  border: '1px solid',
                  borderColor: roleFilter === r ? 'var(--pink-500, #FF2B85)' : 'var(--border, #E5E7EB)',
                  backgroundColor: roleFilter === r ? 'var(--pink-50, #FFF1F7)' : 'transparent',
                  color: roleFilter === r ? 'var(--pink-700, #BA0F5E)' : 'var(--text-body, #374151)',
                  fontWeight: roleFilter === r ? 600 : 500,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  transition: 'all 0.12s ease',
                }}
              >
                {r === 'ALL' ? 'All roles' : ROLE_LABELS[r]}
              </button>
            ))}
          </div>
        }
      />

      <div style={{ backgroundColor: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E5E7EB)', borderRadius: 'var(--radius-md, 12px)', padding: '16px', boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)', fontSize: '12px', backgroundColor: 'var(--surface-alt, #F9FAFB)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Email</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Assigned role</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>City scope</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 500 }}>Last active</th>
                <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 500 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => (
                <tr key={admin.id} style={{ borderBottom: '1px solid var(--border, #E5E7EB)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>{admin.name}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)' }}>{admin.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span
                      style={{
                        backgroundColor: 'var(--surface-alt, #F3F4F6)',
                        color: 'var(--text-body, #374151)',
                        border: '1px solid var(--border, #E5E7EB)',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '11.5px',
                        fontWeight: 500,
                      }}
                    >
                      {ROLE_LABELS[admin.role]}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-body, #374151)' }}>{admin.assignedCities?.join(', ') || 'All Cities'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge variant={admin.status === 'ACTIVE' ? 'success' : 'danger'}>
                      {admin.status}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted, #6B7280)', fontSize: '12.5px' }}>
                    {admin.lastActiveAt}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<KeyRound size={13} />}
                        onClick={() => router.push(`/admin-users/${admin.id}`)}
                      >
                        Permissions
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        style={{ color: 'var(--danger, #DC2626)' }}
                        onClick={() => handleRevokeSession(admin)}
                        title="Revoke active sessions"
                      >
                        <UserX size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Admin User Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Administrator Account"
      >
        <form onSubmit={handleCreateAdmin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Full Name"
            placeholder="e.g. Ananya Roy"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />

          <Input
            label="Corporate Email"
            type="email"
            placeholder="ananya.roy@macra.internal"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
          />

          {!IS_MOCK && (
            <>
              <Input
                label="Mobile Number (for OTP sign-in)"
                type="tel"
                placeholder="9876543210"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
              />
              <Input
                label="Initial Password (min 10 characters)"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={10}
                required
              />
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted, #6B7280)', margin: 0 }}>
                New accounts are created as Organization Admin (full console access). Share the password privately.
              </p>
            </>
          )}

          {IS_MOCK && (
          <>
          <Select
            label="Admin Role"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            required
          >
            <option value={ROLES.OPERATIONS_MANAGER}>Operations Manager (Kitchens & Raiders)</option>
            <option value={ROLES.FINANCE_MANAGER}>Finance Manager (Ledgers, Refunds, Recon)</option>
            <option value={ROLES.SUPPORT_MANAGER}>Support Manager (Tickets & Complaints)</option>
            <option value={ROLES.SUPER_ADMIN}>Super Admin (Full Platform Control)</option>
          </Select>

          <Select
            label="Assigned City Scope"
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            required
          >
            <option value="ALL">All Operating Cities</option>
            <option value="hyd-01">Hyderabad (HYD)</option>
            <option value="blr-01">Bengaluru (BLR)</option>
          </Select>
          </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={addAdminMutation.isPending}>
              Create Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
