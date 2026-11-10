import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../src/auth/AuthContext';
import { expansionService, kitchensService } from '../../../src/services';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Modal } from '../../../src/components/common/Modal';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { Select } from '../../../src/components/forms/Select';
import { Textarea } from '../../../src/components/forms/Textarea';
import { useToast } from '../../../src/components/common/Toast';
import {
  EXPANSION_STATUS_LABELS,
  EXPANSION_STATUS_VARIANTS,
} from '../../../src/config/expansionStatus';
import { MapPin, Settings2, CheckCircle2, ChevronRight, Layers, AlertCircle } from 'lucide-react';

const PIPELINE_COLUMNS = ['NEW', 'UNDER_REVIEW', 'PLANNED', 'LAUNCHED'];

export default function ExpansionIndexPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { activeCityId, user } = useAuth();
  const { addToast } = useToast();

  const [activeView, setActiveView] = useState('pipeline'); // 'pipeline' | 'table'
  const [selectedCluster, setSelectedCluster] = useState(null);
  const [isLaunchModalOpen, setIsLaunchModalOpen] = useState(false);
  const [targetKitchenId, setTargetKitchenId] = useState('');
  const [launchReason, setLaunchReason] = useState('');

  const { data: clustersData, isLoading } = useQuery({
    queryKey: ['expansionClusters', activeCityId],
    queryFn: () => expansionService.getClusters(activeCityId),
  });

  const { data: kitchensData } = useQuery({
    queryKey: ['kitchensList', activeCityId],
    queryFn: () => kitchensService.getKitchens(activeCityId),
  });

  const clusters = clustersData?.data || [];
  const kitchens = kitchensData?.data || [];

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, reason, kitchenId }) =>
      expansionService.updateStatus(id, status, reason, kitchenId, `${user?.firstName} ${user?.lastName}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['expansionClusters']);
      addToast({
        type: 'success',
        title: 'Pipeline Updated',
        message: `Cluster ${res.data.locality} advanced to ${res.data.status}.`,
      });
      setIsLaunchModalOpen(false);
      setSelectedCluster(null);
    },
    onError: (err) => {
      addToast({ type: 'danger', title: 'Action Failed', message: err.message });
    },
  });

  const handleAdvance = (cluster, nextStatus) => {
    if (nextStatus === 'LAUNCHED') {
      setSelectedCluster(cluster);
      setIsLaunchModalOpen(true);
      return;
    }
    updateStatusMutation.mutate({
      id: cluster.id,
      status: nextStatus,
      reason: 'Administrative pipeline progression',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
            Expansion & pipeline
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Cluster customer unserviceable requests by pincode and plan new cloud kitchen launches
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            leftIcon={<Settings2 size={15} />}
            onClick={() => router.push('/expansion/serviceability')}
          >
            Serviceability config
          </Button>
        </div>
      </div>

      {/* Demand Heatmap Summary Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          backgroundColor: 'var(--surface, #FFFFFF)',
          padding: '16px',
          borderRadius: 'var(--radius-md, 12px)',
          border: '1px solid var(--border, #E5E7EB)',
          boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', fontWeight: 500 }}>Total requests</div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
            {clusters.reduce((sum, c) => sum + c.requestCount, 0)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', fontWeight: 500 }}>Active clusters</div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>{clusters.length} pincodes</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', fontWeight: 500 }}>Under review</div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--warning, #D97706)', fontVariantNumeric: 'tabular-nums' }}>
            {clusters.filter((c) => c.status === 'UNDER_REVIEW').length}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', fontWeight: 500 }}>Launched</div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--success, #059669)', fontVariantNumeric: 'tabular-nums' }}>
            {clusters.filter((c) => c.status === 'LAUNCHED').length}
          </div>
        </div>
      </div>

      {/* Pipeline Kanban Board */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          alignItems: 'start',
        }}
      >
        {PIPELINE_COLUMNS.map((colStatus) => {
          const colItems = clusters.filter((c) => c.status === colStatus);

          return (
            <div
              key={colStatus}
              style={{
                backgroundColor: 'var(--surface, #FFFFFF)',
                border: '1px solid var(--border, #E5E7EB)',
                borderRadius: 'var(--radius-md, 12px)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                minHeight: '400px',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border, #E5E7EB)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
                  {EXPANSION_STATUS_LABELS[colStatus]}
                </span>
                <span style={{ backgroundColor: 'var(--surface-alt, #F3F4F6)', color: 'var(--text-body, #374151)', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                  {colItems.length}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {colItems.map((cluster) => (
                  <div
                    key={cluster.id}
                    style={{
                      padding: '12px',
                      backgroundColor: 'var(--surface-alt, #F9FAFB)',
                      border: '1px solid var(--border, #E5E7EB)',
                      borderRadius: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-strong, #111827)' }}>
                        {cluster.locality}
                      </span>
                      <span style={{ fontSize: '11px', backgroundColor: '#FFFFFF', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border, #E5E7EB)', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                        {cluster.pincode}
                      </span>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                      <strong style={{ color: 'var(--text-strong, #111827)' }}>{cluster.requestCount}</strong> customer requests
                    </div>

                    {cluster.notes && (
                      <p style={{ fontSize: '12px', color: 'var(--text-body, #374151)', lineHeight: '1.4' }}>
                        {cluster.notes}
                      </p>
                    )}

                    {/* Progression Actions */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '4px' }}>
                      {colStatus === 'NEW' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAdvance(cluster, 'UNDER_REVIEW')}
                        >
                          Review →
                        </Button>
                      )}
                      {colStatus === 'UNDER_REVIEW' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAdvance(cluster, 'PLANNED')}
                        >
                          Plan launch →
                        </Button>
                      )}
                      {colStatus === 'PLANNED' && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleAdvance(cluster, 'LAUNCHED')}
                        >
                          Launch
                        </Button>
                      )}
                      {colStatus === 'LAUNCHED' && (
                        <span style={{ fontSize: '11px', color: 'var(--success, #059669)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={12} /> Service active
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Guarded Launch Link to Cloud Kitchen */}
      <Modal
        isOpen={isLaunchModalOpen}
        onClose={() => setIsLaunchModalOpen(false)}
        title={`Confirm Launch for ${selectedCluster?.locality}?`}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsLaunchModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() =>
                updateStatusMutation.mutate({
                  id: selectedCluster.id,
                  status: 'LAUNCHED',
                  reason: launchReason,
                  kitchenId: targetKitchenId,
                })
              }
              isLoading={updateStatusMutation.isPending}
              disabled={!targetKitchenId || !launchReason.trim()}
            >
              Complete Launch & Activate
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-body)' }}>
            To protect operational SLA, transitioning an expansion cluster to <strong>LAUNCHED</strong> strictly requires linking an active cloud kitchen facility.
          </p>

          <Select
            label="Linked Fulfilling Kitchen"
            required
            value={targetKitchenId}
            onChange={(e) => setTargetKitchenId(e.target.value)}
          >
            <option value="">-- Choose Cloud Kitchen --</option>
            {kitchens.filter((k) => k.status === 'OPEN').map((k) => (
              <option key={k.id} value={k.id}>{k.name} ({k.cityName})</option>
            ))}
          </Select>

          <Textarea
            label="Operational Feasibility & Launch Reason"
            required
            placeholder="Document route feasibility, kitchen capacity, and dispatch approval..."
            value={launchReason}
            onChange={(e) => setLaunchReason(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}

