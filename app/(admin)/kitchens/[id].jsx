import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kitchensService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { useToast } from '../../../src/components/common/Toast';
import { useAuth } from '../../../src/auth/AuthContext';
import {
  ArrowLeft,
  Store,
  Clock,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Package,
  Truck,
  Users,
  Activity,
} from 'lucide-react';

const TABS = [
  'Overview',
  'Orders',
  'Menu Availability',
  'Inventory',
  'Procurement',
  'Suppliers',
  'Production',
  'Wastage',
  'Staff',
  'Attendance',
  'Performance',
];

export default function KitchenDetailPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('Overview');
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('BUSY');

  const { data, isLoading } = useQuery({
    queryKey: ['kitchenDetail', id],
    queryFn: () => kitchensService.getKitchenById(id),
    enabled: !!id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: (reason) =>
      kitchensService.updateKitchenStatus(id, targetStatus, reason, `${user?.firstName} ${user?.lastName}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['kitchenDetail', id]);
      addToast({
        type: 'success',
        title: 'Status Updated',
        message: `${res.data.name} status is now ${res.data.status}.`,
      });
      setIsStatusModalOpen(false);
    },
    onError: (err) => addToast({ type: 'danger', title: 'Update Failed', message: err.message }),
  });

  const kitchen = data?.data;

  if (isLoading || !kitchen) {
    return <div style={{ padding: '32px', textAlign: 'center' }}>Loading kitchen profile...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
                {kitchen.name}
              </h1>
              <StatusBadge variant={kitchen.status === 'OPEN' ? 'success' : kitchen.status === 'BUSY' ? 'warning' : 'danger'}>
                {kitchen.status}
              </StatusBadge>
            </div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {kitchen.cityName} • {kitchen.address}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            onClick={() => {
              setTargetStatus(kitchen.status === 'OPEN' ? 'BUSY' : 'OPEN');
              setIsStatusModalOpen(true);
            }}
          >
            Switch to {kitchen.status === 'OPEN' ? 'BUSY' : 'OPEN'}
          </Button>
        </div>
      </div>

      {/* 11-Tab Navigation Bar */}
      <div style={{ borderBottom: '1px solid var(--border)', overflowX: 'auto', display: 'flex', gap: '4px' }}>
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: activeTab === tab ? '2px solid var(--pink-500)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === tab ? 'var(--pink-700)' : 'var(--text-muted)',
              fontWeight: activeTab === tab ? 600 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div style={{ backgroundColor: 'var(--surface)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
        {/* Tab 1: Overview */}
        {activeTab === 'Overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            <div style={{ padding: '16px', backgroundColor: 'var(--surface-alt)', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>OPERATING HOURS</div>
              <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px' }}>{kitchen.openedAt} - {kitchen.closesAt}</div>
            </div>
            <div style={{ padding: '16px', backgroundColor: 'var(--surface-alt)', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>ACTIVE PREP ORDERS</div>
              <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px', color: 'var(--pink-700)' }}>{kitchen.activeOrdersCount} orders</div>
            </div>
            <div style={{ padding: '16px', backgroundColor: 'var(--surface-alt)', borderRadius: '8px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>CUSTOMER RATING</div>
              <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px', color: '#D97706' }}>★ {kitchen.rating} / 5.0</div>
            </div>
          </div>
        )}

        {/* Tab 4: Inventory */}
        {activeTab === 'Inventory' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Stock Levels & Thresholds</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                  <th style={{ padding: '10px 14px' }}>INGREDIENT</th>
                  <th style={{ padding: '10px 14px' }}>CURRENT STOCK</th>
                  <th style={{ padding: '10px 14px' }}>MIN THRESHOLD</th>
                  <th style={{ padding: '10px 14px' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {kitchen.inventory?.map((inv) => (
                  <tr key={inv.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{inv.ingredient}</td>
                    <td style={{ padding: '12px 14px' }}>{inv.currentKg} kg</td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{inv.thresholdKg} kg</td>
                    <td style={{ padding: '12px 14px' }}>
                      <StatusBadge variant={inv.status === 'NORMAL' ? 'success' : inv.status === 'LOW' ? 'warning' : 'danger'}>
                        {inv.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Procurement */}
        {activeTab === 'Procurement' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Purchase Orders (POs)</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                  <th style={{ padding: '10px 14px' }}>PO ID</th>
                  <th style={{ padding: '10px 14px' }}>SUPPLIER</th>
                  <th style={{ padding: '10px 14px' }}>ITEMS</th>
                  <th style={{ padding: '10px 14px' }}>TOTAL VALUE</th>
                  <th style={{ padding: '10px 14px' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {kitchen.procurement?.map((po) => (
                  <tr key={po.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--pink-700)' }}>{po.id}</td>
                    <td style={{ padding: '12px 14px' }}>{po.supplier}</td>
                    <td style={{ padding: '12px 14px' }}>{po.items}</td>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{formatCurrency(po.totalPaise)}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <StatusBadge variant={po.status === 'APPROVED' ? 'success' : 'warning'}>
                        {po.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 7: Production */}
        {activeTab === 'Production' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Active Production Batches</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {kitchen.productionBatches?.map((batch) => (
                <div key={batch.id} style={{ padding: '14px', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{batch.recipe}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Batch #{batch.id} • Target: {batch.targetPortions} portions</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontWeight: 600 }}>{batch.completedPortions} / {batch.targetPortions}</span>
                    <StatusBadge variant={batch.status === 'COMPLETED' ? 'success' : 'primary'}>
                      {batch.status}
                    </StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 9: Staff */}
        {activeTab === 'Staff' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Kitchen Personnel Roster</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {kitchen.staff?.map((st) => (
                <div key={st.id} style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <div style={{ fontWeight: 600 }}>{st.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{st.role}</div>
                  <div style={{ marginTop: '10px' }}>
                    <StatusBadge variant={st.status === 'ON_DUTY' ? 'success' : 'muted'}>
                      {st.status}
                    </StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Other Tabs Fallback */}
        {!['Overview', 'Inventory', 'Procurement', 'Production', 'Staff'].includes(activeTab) && (
          <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
            Viewing <strong>{activeTab}</strong> telemetry for {kitchen.name}. Operating in compliance with Kitchen Module SLA.
          </div>
        )}
      </div>

      {/* Operational Status Change Confirm Dialog */}
      <ConfirmDialog
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title={`Change Kitchen Operational Status to ${targetStatus}?`}
        description="Setting status to BUSY throttles customer ordering queue, while OFFLINE halts automatic order routing to this kitchen."
        confirmLabel="Update Facility Status"
        confirmVariant="primary"
        requireReason={true}
        reasonPlaceholder="Mandatory reason for operational status intervention..."
        isLoading={updateStatusMutation.isPending}
        onConfirm={(reason) => updateStatusMutation.mutate(reason)}
      />
    </div>
  );
}

