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
            Delivery coverage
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
                      <strong style={{ color: 'var(--text-strong, #111827)' }}>{cluster.requestCount}</strong> customer {cluster.requestCount === 1 ? 'request' : 'requests'}
                      {cluster.city ? ` · ${cluster.city}` : ''}
                    </div>

                    {(cluster.lat != null && cluster.lng != null) || cluster.lastRequestedAt ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--text-muted, #6B7280)', gap: '8px', flexWrap: 'wrap' }}>
                        {cluster.lat != null && cluster.lng != null ? (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${cluster.lat},${cluster.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#FF2B85', fontWeight: 600, textDecoration: 'none' }}
                          >
                            📍 {Number(cluster.lat).toFixed(4)}, {Number(cluster.lng).toFixed(4)}
                          </a>
                        ) : <span />}
                        {cluster.lastRequestedAt ? (
                          <span>{new Date(cluster.lastRequestedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        ) : null}
                      </div>
                    ) : null}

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

      <ExpansionRequestsTable />
    </div>
  );
}

/** Individual expansion requests from customers (guests included), newest first. */
function ExpansionRequestsTable() {
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const params = {
    ...(/^\d{6}$/.test(pincode) ? { pincode } : {}),
    ...(city.trim() ? { city: city.trim() } : {}),
    limit: 200,
  };
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['expansionRequests', params],
    queryFn: () => expansionService.listRequests(params),
  });
  const rows = data?.data || [];
  const cell = { padding: '10px 14px' };

  return (
    <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontWeight: 600 }}>Customer requests</div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
            Requests from locations outside the service area. Phone numbers are masked.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Pincode"
            style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: '8px', width: '110px' }}
          />
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            maxLength={120}
            style={{ padding: '6px 10px', border: '1px solid var(--border)', borderRadius: '8px', width: '160px' }}
          />
        </div>
      </div>
      {isError ? (
        <div style={{ padding: '16px', color: 'var(--danger)' }}>
          Could not load requests: {error?.message}{' '}
          <Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={cell}>REQUESTED</th>
                <th style={cell}>LOCALITY</th>
                <th style={cell}>PINCODE</th>
                <th style={cell}>CITY / STATE</th>
                <th style={cell}>COORDINATES</th>
                <th style={cell}>REQUESTER</th>
                <th style={cell}>AREA STATUS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td style={cell} colSpan={7}>Loading…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td style={{ ...cell, color: 'var(--text-muted)' }} colSpan={7}>No requests match these filters.</td></tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={cell}>{r.createdAt ? new Date(r.createdAt).toLocaleString('en-IN') : '—'}</td>
                    <td style={cell}>{r.locality || '—'}{r.addressLine ? <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.addressLine}</div> : null}</td>
                    <td style={cell}>{r.pincode}</td>
                    <td style={cell}>{[r.city, r.state].filter(Boolean).join(', ') || '—'}</td>
                    <td style={cell}>
                      {r.lat != null && r.lng != null ? (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#FF2B85', fontWeight: 500, textDecoration: 'none', fontSize: '12.5px' }}
                        >
                          {Number(r.lat).toFixed(4)}, {Number(r.lng).toFixed(4)}
                        </a>
                      ) : '—'}
                    </td>
                    <td style={cell}>{r.isGuest ? 'Guest' : `Customer #${r.customerId}`}{r.contactPhoneMasked ? ` · ${r.contactPhoneMasked}` : ''}</td>
                    <td style={cell}>
                      <StatusBadge variant={EXPANSION_STATUS_VARIANTS[r.areaStatus] || 'muted'}>
                        {EXPANSION_STATUS_LABELS[r.areaStatus] || r.areaStatus}
                      </StatusBadge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

