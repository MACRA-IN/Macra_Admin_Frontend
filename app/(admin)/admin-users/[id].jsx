import React, { useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckSquare, RotateCcw, Save, ShieldCheck, Info } from 'lucide-react';
import { adminUsersService } from '../../../src/services';
import { useAuth } from '../../../src/auth/AuthContext';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { useToast } from '../../../src/components/common/Toast';

const DEFAULT_MODULES = [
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

const DEFAULT_ACTIONS = ['view', 'create', 'edit', 'approve', 'publish', 'refund', 'export', 'delete'];

function cloneMatrix(src = {}, modules = DEFAULT_MODULES, actions = DEFAULT_ACTIONS) {
  const next = {};
  for (const mod of modules) {
    const allowed = Array.isArray(src[mod]) ? src[mod] : [];
    next[mod] = actions.filter((act) => allowed.includes(act));
  }
  return next;
}

function matricesEqual(a, b, modules) {
  for (const mod of modules) {
    const arrA = a[mod] || [];
    const arrB = b[mod] || [];
    if (arrA.length !== arrB.length) return false;
    for (let i = 0; i < arrA.length; i += 1) {
      if (arrA[i] !== arrB[i]) return false;
    }
  }
  return true;
}

export default function UserPermissionsPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const { user: currentUser } = useAuth();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['adminUserPermissions', String(id)],
    queryFn: () => adminUsersService.getAdminUserPermissions(String(id)),
    enabled: !!id,
  });

  const payload = data?.data || null;
  const modules = payload?.modules || DEFAULT_MODULES;
  const actions = payload?.actions || DEFAULT_ACTIONS;

  const savedMatrix = useMemo(
    () => cloneMatrix(payload?.matrix || {}, modules, actions),
    [payload?.matrix, modules, actions]
  );

  const [draftMatrix, setDraftMatrix] = useState(() => cloneMatrix({}, DEFAULT_MODULES, DEFAULT_ACTIONS));

  useEffect(() => {
    if (payload?.matrix) {
      setDraftMatrix(cloneMatrix(payload.matrix, modules, actions));
    }
  }, [payload, modules, actions]);

  const isTargetSuperAdmin = payload?.isSuperAdmin === true || payload?.role === 'SUPER_ADMIN';
  const isSelf = currentUser?.id !== undefined && String(currentUser.id) === String(id);
  const viewerIsSuperAdmin = !currentUser?.backendRole || currentUser.backendRole === 'SUPER_ADMIN';
  const canEdit = Boolean(payload) && viewerIsSuperAdmin && !isTargetSuperAdmin && !isSelf;

  const isDirty = payload ? !matricesEqual(draftMatrix, savedMatrix, modules) : false;

  const saveMutation = useMutation({
    mutationFn: (matrix) => adminUsersService.updateAdminUserPermissions(String(id), matrix),
    onSuccess: (res) => {
      queryClient.setQueryData(['adminUserPermissions', String(id)], res);
      queryClient.invalidateQueries({ queryKey: ['adminUserPermissions', String(id)] });
      addToast({
        type: 'success',
        title: 'Permissions Saved',
        message: `Permission overrides updated for ${payload?.name || `account #${id}`}.`,
      });
    },
    onError: (err) => {
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: err?.message || 'Could not update permission overrides.',
      });
    },
  });

  const toggleCell = (mod, act) => {
    if (!canEdit) return;
    setDraftMatrix((prev) => {
      const current = prev[mod] || [];
      const has = current.includes(act);
      const updated = has
        ? current.filter((item) => item !== act)
        : actions.filter((item) => current.includes(item) || item === act);
      return { ...prev, [mod]: updated };
    });
  };

  const toggleRow = (mod) => {
    if (!canEdit) return;
    setDraftMatrix((prev) => {
      const allSelected = (prev[mod] || []).length === actions.length;
      return { ...prev, [mod]: allSelected ? [] : [...actions] };
    });
  };

  const toggleColumn = (act) => {
    if (!canEdit) return;
    setDraftMatrix((prev) => {
      const allSelected = modules.every((mod) => (prev[mod] || []).includes(act));
      const next = { ...prev };
      for (const mod of modules) {
        const current = next[mod] || [];
        next[mod] = allSelected
          ? current.filter((item) => item !== act)
          : actions.filter((item) => current.includes(item) || item === act);
      }
      return next;
    });
  };

  const selectAll = () => {
    if (!canEdit) return;
    const next = {};
    for (const mod of modules) next[mod] = [...actions];
    setDraftMatrix(next);
  };

  const clearAll = () => {
    if (!canEdit) return;
    const next = {};
    for (const mod of modules) next[mod] = [];
    setDraftMatrix(next);
  };

  const resetChanges = () => {
    setDraftMatrix(cloneMatrix(savedMatrix, modules, actions));
  };

  const grantedCount = modules.reduce((sum, mod) => sum + (draftMatrix[mod]?.length || 0), 0);
  const totalCount = modules.length * actions.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-strong)', margin: 0 }}>
                Granular Permission Matrix Editor
              </h1>
              {isDirty && <StatusBadge variant="warning">Unsaved changes</StatusBadge>}
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '4px 0 0' }}>
              {payload
                ? `${payload.name}${payload.email ? ` (${payload.email})` : ''} • ${payload.role} • ${grantedCount}/${totalCount} permissions enabled`
                : `Configure explicit module x action authorizations for account #${id}.`}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {canEdit && (
            <>
              <Button variant="outline" size="sm" leftIcon={<CheckSquare size={14} />} onClick={selectAll}>
                Select All
              </Button>
              <Button variant="outline" size="sm" onClick={clearAll}>
                Clear All
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw size={14} />}
                onClick={resetChanges}
                disabled={!isDirty || saveMutation.isPending}
              >
                Reset
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Save size={14} />}
                isLoading={saveMutation.isPending}
                disabled={!isDirty}
                onClick={() => saveMutation.mutate(draftMatrix)}
              >
                Save Permissions
              </Button>
            </>
          )}
        </div>
      </div>

      {isError && (
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 'var(--radius-md, 10px)',
            border: '1px solid #FECACA',
            backgroundColor: '#FEF2F2',
            color: '#991B1B',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <span>{error?.message || 'Failed to load permission overrides.'}</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      {!isLoading && payload && isTargetSuperAdmin && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md, 10px)',
            border: '1px solid #BFDBFE',
            backgroundColor: '#EFF6FF',
            color: '#1E40AF',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
          }}
        >
          <ShieldCheck size={16} />
          <span>
            <strong>Super Admin account:</strong> Always has unrestricted access across all modules and cannot be overridden.
          </span>
        </div>
      )}

      {!isLoading && payload && !isTargetSuperAdmin && isSelf && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md, 10px)',
            border: '1px solid #FDE68A',
            backgroundColor: '#FFFBEB',
            color: '#92400E',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
          }}
        >
          <Info size={16} />
          <span>You cannot modify your own permissions. Ask another Super Admin to update this account.</span>
        </div>
      )}

      {!isLoading && payload && !isTargetSuperAdmin && !isSelf && !viewerIsSuperAdmin && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md, 10px)',
            border: '1px solid #BFDBFE',
            backgroundColor: '#EFF6FF',
            color: '#1E40AF',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
          }}
        >
          <Info size={16} />
          <span>Read-only view. Only a Super Admin can modify per-account permission overrides.</span>
        </div>
      )}

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', backgroundColor: 'var(--surface-alt)' }}>
              <th style={{ padding: '12px 16px', fontWeight: 700 }}>MODULE</th>
              {actions.map((action) => {
                const colChecked = modules.length > 0 && modules.every((mod) => (draftMatrix[mod] || []).includes(action));
                return (
                  <th
                    key={action}
                    style={{
                      padding: '12px 10px',
                      textAlign: 'center',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      fontSize: '11px',
                      color: 'var(--text-muted)',
                      cursor: canEdit ? 'pointer' : 'default',
                      userSelect: 'none',
                    }}
                    title={canEdit ? `Toggle all ${action} permissions` : undefined}
                    onClick={() => toggleColumn(action)}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                      <span>{action}</span>
                      {canEdit && (
                        <input
                          type="checkbox"
                          checked={colChecked}
                          onChange={() => {}}
                          style={{ width: '13px', height: '13px', accentColor: 'var(--pink-500)', pointerEvents: 'none' }}
                        />
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={actions.length + 1} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading permissions...
                </td>
              </tr>
            ) : (
              modules.map((mod) => {
                const rowChecked = (draftMatrix[mod] || []).length === actions.length;
                return (
                  <tr key={mod} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td
                      style={{
                        padding: '12px 16px',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        cursor: canEdit ? 'pointer' : 'default',
                        userSelect: 'none',
                      }}
                      title={canEdit ? `Toggle all actions for ${mod}` : undefined}
                      onClick={() => toggleRow(mod)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {canEdit && (
                          <input
                            type="checkbox"
                            checked={rowChecked}
                            onChange={() => {}}
                            style={{ width: '14px', height: '14px', accentColor: 'var(--pink-500)', pointerEvents: 'none' }}
                          />
                        )}
                        <span>{mod.replace(/([A-Z])/g, ' $1')}</span>
                      </div>
                    </td>
                    {actions.map((act) => {
                      const isChecked = draftMatrix[mod]?.includes(act);
                      return (
                        <td key={act} style={{ padding: '12px 10px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={!!isChecked}
                            disabled={!canEdit || saveMutation.isPending}
                            onChange={() => toggleCell(mod, act)}
                            style={{
                              width: '16px',
                              height: '16px',
                              accentColor: 'var(--pink-500)',
                              cursor: canEdit ? 'pointer' : 'not-allowed',
                            }}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
