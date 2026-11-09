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
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Expansion Demand & Pipeline Board
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Cluster customer unserviceable requests by pincode and plan new cloud kitchen launches.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            leftIcon={<Settings2 size={16} />}
            onClick={() => router.push('/expansion/serviceability')}
          >
            Serviceability Configuration
          </Button>
        </div>
      </div>

      {/* Demand Heatmap Summary Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          backgroundColor: 'var(--surface)',
          padding: '16px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>TOTAL REQUESTS</div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--pink-700)' }}>
            {clusters.reduce((sum, c) => sum + c.requestCount, 0)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ACTIVE CLUSTERS</div>
          <div style={{ fontSize: '20px', fontWeight: 700 }}>{clusters.length} Pincodes</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>UNDER REVIEW</div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--warning)' }}>
            {clusters.filter((c) => c.status === 'UNDER_REVIEW').length}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>SUCCESSFULLY LAUNCHED</div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--success)' }}>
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
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                minHeight: '400px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-strong)' }}>
                  {EXPANSION_STATUS_LABELS[colStatus]}
                </span>
                <span style={{ backgroundColor: 'var(--pink-50)', color: 'var(--pink-700)', padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 }}>
                  {colItems.length}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {colItems.map((cluster) => (
                  <div
                    key={cluster.id}
                    style={{
                      padding: '12px',
                      backgroundColor: 'var(--surface-alt)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-strong)' }}>
                        {cluster.locality}
                      </span>
                      <span style={{ fontSize: '11px', backgroundColor: '#FFFFFF', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border)', fontWeight: 600 }}>
                        {cluster.pincode}
                      </span>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--pink-700)', fontWeight: 600 }}>
                      🔥 {cluster.requestCount} Customer Requests
                    </div>

                    {cluster.notes && (
                      <p style={{ fontSize: '12px', color: 'var(--text-body)', lineHeight: '1.4' }}>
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
                          Plan Launch →
                        </Button>
                      )}
                      {colStatus === 'PLANNED' && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleAdvance(cluster, 'LAUNCHED')}
                        >
                          🚀 Launch
                        </Button>
                      )}
                      {colStatus === 'LAUNCHED' && (
                        <span style={{ fontSize: '11px', color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={12} /> Service Active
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

