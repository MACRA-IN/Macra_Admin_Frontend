import React, { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { financeService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { KpiCard } from '../../../src/components/common/KpiCard';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ErrorState } from '../../../src/components/common/ErrorState';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { useToast } from '../../../src/components/common/Toast';
import { ArrowLeft, Download } from 'lucide-react';
import { exportToCsv } from '../../../src/utils/csv';

/**
 * Cash on Delivery: what riders must collect, what they collected, and what has been
 * settled with Macra. Collection and settlement are separate states on the server.
 */
const TABS = [
  { id: 'UNSETTLED', label: 'Collected, not settled', params: { status: 'COLLECTED', settlement: 'UNSETTLED' } },
  { id: 'PENDING', label: 'Awaiting collection', params: { status: 'PENDING_COLLECTION' } },
  { id: 'FAILED', label: 'Collection failed', params: { status: 'COLLECTION_FAILED' } },
  { id: 'SETTLED', label: 'Settled', params: { settlement: 'SETTLED' } },
  { id: 'ALL', label: 'All', params: {} },
];

const COLLECTION_VARIANT = {
  PENDING_COLLECTION: 'warning',
  COLLECTED: 'success',
  COLLECTION_FAILED: 'danger',
  CANCELLED: 'muted',
};

const th = { padding: '12px 16px' };
const td = { padding: '12px 16px' };

export default function CodFinancePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [tab, setTab] = useState('UNSETTLED');
  const [selected, setSelected] = useState([]);
  const [reference, setReference] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const activeTab = TABS.find((t) => t.id === tab) || TABS[0];

  const summaryQuery = useQuery({ queryKey: ['codSummary'], queryFn: () => financeService.getCodSummary() });
  const listQuery = useQuery({
    queryKey: ['codCollections', tab],
    queryFn: () => financeService.listCodCollections(activeTab.params),
  });

  const summary = summaryQuery.data?.data;
  const rows = useMemo(() => listQuery.data?.data || [], [listQuery.data]);
  const settleable = rows.filter((r) => r.collectionStatus === 'COLLECTED' && r.settlementStatus === 'UNSETTLED');
  const selectedPaise = rows
    .filter((r) => selected.includes(r.orderId))
    .reduce((sum, r) => sum + (r.collectedPaise || 0), 0);

  const settleMutation = useMutation({
    mutationFn: (reason) =>
      financeService.settleCodCollections({
        orderIds: selected,
        reference: reference.trim() || undefined,
        reason,
      }),
    onSuccess: (res) => {
      const result = res?.data || {};
      const skipped = result.skipped?.length || 0;
      addToast({
        type: 'success',
        title: `Settled ${result.settled?.length || 0} order(s)`,
        message: `${formatCurrency(result.settledPaise || 0)} recorded${skipped ? `; ${skipped} skipped` : ''}.`,
      });
      setSelected([]);
      setReference('');
      setConfirmOpen(false);
      queryClient.invalidateQueries({ queryKey: ['codSummary'] });
      queryClient.invalidateQueries({ queryKey: ['codCollections'] });
      queryClient.invalidateQueries({ queryKey: ['reconciliationSummary'] });
    },
    onError: (err) => {
      addToast({ type: 'error', title: 'Settlement failed', message: err?.message || 'Request failed.' });
    },
  });

  const toggle = (orderId) =>
    setSelected((cur) => (cur.includes(orderId) ? cur.filter((id) => id !== orderId) : [...cur, orderId]));

  const handleExport = () => {
    exportToCsv(`macra-cod-${tab.toLowerCase()}`, rows, [
      { key: 'orderId', label: 'Order' },
      { key: 'kitchenName', label: 'Kitchen' },
      { key: 'riderName', label: 'Rider' },
      { key: 'expectedPaise', label: 'Expected (Paise)' },
      { key: 'collectedPaise', label: 'Collected (Paise)' },
      { key: 'collectionStatus', label: 'Collection' },
      { key: 'settlementStatus', label: 'Settlement' },
      { key: 'settlementReference', label: 'Reference' },
      { key: 'collectedAt', label: 'Collected At' },
      { key: 'settledAt', label: 'Settled At' },
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>Cash on Delivery</h1>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
              Cash collected by riders and its settlement with Macra
            </p>
          </div>
        </div>
        <Button variant="outline" leftIcon={<Download size={16} />} onClick={handleExport} disabled={!rows.length}>
          Export
        </Button>
      </div>

      {summaryQuery.isError ? (
        <ErrorState title="Could not load COD summary" message={summaryQuery.error?.message} onRetry={summaryQuery.refetch} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <KpiCard
            title="Awaiting collection"
            value={formatCurrency(summary?.pendingCollectionPaise ?? 0)}
            periodLabel={`${summary?.pendingCollectionCount ?? 0} orders`}
          />
          <KpiCard
            title="With riders (unsettled)"
            value={formatCurrency(summary?.unsettledWithRidersPaise ?? 0)}
            periodLabel={`${summary?.unsettledWithRidersCount ?? 0} orders`}
          />
          <KpiCard
            title="Settled"
            value={formatCurrency(summary?.settledPaise ?? 0)}
            periodLabel={`${summary?.settledCount ?? 0} orders`}
          />
          <KpiCard
            title="Collection failed"
            value={formatCurrency(summary?.collectionFailedPaise ?? 0)}
            periodLabel={`${summary?.collectionFailedCount ?? 0} orders`}
          />
        </div>
      )}

      {summary?.unsettledByRider?.length ? (
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
          <div style={{ fontWeight: 600, marginBottom: '8px' }}>Cash held by riders</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {summary.unsettledByRider.map((r) => (
              <div key={r.riderId || r.riderName} style={{ fontSize: '13px' }}>
                <strong>{r.riderName || r.riderId || 'Unknown rider'}</strong>: {formatCurrency(r.amountPaise)} ({r.orders})
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {TABS.map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={t.id === tab ? 'primary' : 'outline'}
            onClick={() => {
              setTab(t.id);
              setSelected([]);
            }}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab === 'UNSETTLED' && settleable.length ? (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Deposit / receipt reference (optional)"
            maxLength={120}
            style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', minWidth: '260px' }}
          />
          <Button
            variant="primary"
            disabled={!selected.length}
            isLoading={settleMutation.isPending}
            onClick={() => setConfirmOpen(true)}
          >
            Mark {selected.length || ''} settled ({formatCurrency(selectedPaise)})
          </Button>
        </div>
      ) : null}

      {listQuery.isError ? (
        <ErrorState title="Could not load COD orders" message={listQuery.error?.message} onRetry={listQuery.refetch} />
      ) : (
        <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                <th style={th} />
                <th style={th}>ORDER</th>
                <th style={th}>KITCHEN</th>
                <th style={th}>RIDER</th>
                <th style={th}>EXPECTED</th>
                <th style={th}>COLLECTED</th>
                <th style={th}>COLLECTION</th>
                <th style={th}>SETTLEMENT</th>
                <th style={th}>UPDATED</th>
              </tr>
            </thead>
            <tbody>
              {listQuery.isLoading ? (
                <tr><td style={td} colSpan={9}>Loading…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td style={{ ...td, color: 'var(--text-muted)' }} colSpan={9}>No cash on delivery orders in this view.</td></tr>
              ) : (
                rows.map((r) => {
                  const canSettle = r.collectionStatus === 'COLLECTED' && r.settlementStatus === 'UNSETTLED';
                  return (
                    <tr key={r.internalOrderId || r.orderId} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={td}>
                        {canSettle ? (
                          <input
                            type="checkbox"
                            aria-label={`Select ${r.orderId}`}
                            checked={selected.includes(r.orderId)}
                            onChange={() => toggle(r.orderId)}
                          />
                        ) : null}
                      </td>
                      <td style={{ ...td, fontWeight: 600, color: 'var(--pink-700)' }}>{r.orderId}</td>
                      <td style={td}>{r.kitchenName || '—'}</td>
                      <td style={td}>{r.riderName || r.riderId || '—'}</td>
                      <td style={td}>{formatCurrency(r.expectedPaise)}</td>
                      <td style={td}>
                        {r.collectedPaise == null ? '—' : formatCurrency(r.collectedPaise)}
                        {r.shortfallPaise ? (
                          <div style={{ fontSize: '12px', color: 'var(--danger)' }}>Short {formatCurrency(r.shortfallPaise)}</div>
                        ) : null}
                      </td>
                      <td style={td}>
                        <StatusBadge variant={COLLECTION_VARIANT[r.collectionStatus] || 'muted'}>
                          {String(r.collectionStatus || '').replace(/_/g, ' ')}
                        </StatusBadge>
                        {r.failureReason ? <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.failureReason}</div> : null}
                      </td>
                      <td style={td}>
                        <StatusBadge variant={r.settlementStatus === 'SETTLED' ? 'success' : 'info'}>{r.settlementStatus}</StatusBadge>
                        {r.settlementReference ? <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.settlementReference}</div> : null}
                      </td>
                      <td style={{ ...td, fontSize: '12px', color: 'var(--text-muted)' }}>
                        {formatDate(r.settledAt || r.collectedAt || r.createdAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={(reason) => settleMutation.mutate(reason)}
        title="Record cash settlement"
        description={`Mark ${selected.length} order(s) worth ${formatCurrency(selectedPaise)} as settled with Macra. This is recorded in the audit log.`}
        confirmLabel="Mark settled"
        confirmVariant="primary"
        requireReason
        reasonPlaceholder="e.g. Cash deposited at hub by rider"
        isLoading={settleMutation.isPending}
      />
    </div>
  );
}
