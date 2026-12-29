import React, { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, RefreshCw, RotateCcw } from 'lucide-react';
import { financeApiService } from '../../../src/services/api/finance.api';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Modal } from '../../../src/components/common/Modal';
import { useToast } from '../../../src/components/common/Toast';
import { useAuth } from '../../../src/auth/AuthContext';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';

const REFUNDABLE_STATUSES = ['CAPTURED', 'PARTIALLY_REFUNDED', 'REFUND_REQUIRED'];
const QUEUE_STATUSES = ['REFUND_REQUIRED', 'REFUND_PENDING', 'PARTIALLY_REFUNDED', 'REFUNDED', 'REFUND_FAILED'];

function statusVariant(status) {
  if (status === 'REFUNDED' || status === 'CAPTURED') return 'success';
  if (status === 'REFUND_REQUIRED' || status === 'REFUND_FAILED') return 'danger';
  if (status === 'REFUND_PENDING' || status === 'PARTIALLY_REFUNDED') return 'warning';
  return 'default';
}

export default function RefundsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { activeCityId } = useAuth();
  const { addToast } = useToast();
  const [filter, setFilter] = useState('QUEUE');
  const [target, setTarget] = useState(null);
  const [reason, setReason] = useState('');

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['financeTransactions', activeCityId],
    queryFn: () => financeApiService.getTransactions(activeCityId),
  });

  const transactions = useMemo(() => {
    const raw = data?.data || data || [];
    return Array.isArray(raw) ? raw : [];
  }, [data]);

  const rows = useMemo(() => {
    if (filter === 'ALL') return transactions.filter((t) => String(t.paymentMethod || '').toUpperCase() !== 'COD');
    return transactions.filter((t) => QUEUE_STATUSES.includes(t.paymentStatus));
  }, [transactions, filter]);

  const reconcileMutation = useMutation({
    mutationFn: (orderId) => financeApiService.reconcileOrderPayment(orderId),
    onSuccess: () => {
      addToast?.({ type: 'success', title: 'Payment reconciled', message: 'Status refreshed from Razorpay.' });
      queryClient.invalidateQueries({ queryKey: ['financeTransactions'] });
    },
    onError: (err) => {
      addToast?.({ type: 'danger', title: 'Reconcile failed', message: err?.message || 'Unable to reconcile payment.' });
    },
  });

  const refundMutation = useMutation({
    mutationFn: ({ orderId, refundReason }) =>
      financeApiService.refundOrderPayment(orderId, { reason: refundReason }),
    onSuccess: (res) => {
      const id = res?.data?.refundId || res?.refundId || '';
      addToast?.({
        type: 'success',
        title: 'Refund initiated',
        message: id ? `Razorpay refund ${id} requested.` : 'Refund requested.',
      });
      setTarget(null);
      setReason('');
      queryClient.invalidateQueries({ queryKey: ['financeTransactions'] });
    },
    onError: (err) => {
      addToast?.({ type: 'danger', title: 'Refund failed', message: err?.message || 'Unable to initiate refund.' });
    },
  });

  const handleConfirmRefund = () => {
    if (!target) return;
    const trimmed = reason.trim();
    if (trimmed.length < 3) {
      addToast?.({ type: 'warning', title: 'Reason required', message: 'Enter a brief reason (at least 3 characters).' });
      return;
    }
    refundMutation.mutate({ orderId: target.orderId, refundReason: trimmed });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Refunds & Payment Exceptions
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Issue atomic Razorpay refunds and reconcile late or pending online payments.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant={filter === 'QUEUE' ? 'primary' : 'outline'} size="sm" onClick={() => setFilter('QUEUE')}>
            Refund Queue
          </Button>
          <Button variant={filter === 'ALL' ? 'primary' : 'outline'} size="sm" onClick={() => setFilter('ALL')}>
            All Online Payments
          </Button>
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw size={14} /> Refresh
          </Button>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>ORDER ID</th>
              <th style={{ padding: '12px 16px' }}>CUSTOMER</th>
              <th style={{ padding: '12px 16px' }}>AMOUNT</th>
              <th style={{ padding: '12px 16px' }}>PAYMENT ID</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
              <th style={{ padding: '12px 16px' }}>DATE</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading payment transactions...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  {filter === 'QUEUE' ? 'No refunds or payment exceptions pending.' : 'No online payments found.'}
                </td>
              </tr>
            ) : (
              rows.map((txn) => {
                const canRefund = REFUNDABLE_STATUSES.includes(txn.paymentStatus) && Boolean(txn.razorpayPaymentId);
                return (
                  <tr key={txn.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{txn.orderId}</td>
                    <td style={{ padding: '12px 16px' }}>{txn.customerName || '—'}</td>
                    <td style={{ padding: '12px 16px' }}>{formatCurrency(txn.grossPaise || 0)}</td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      {txn.razorpayPaymentId || '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge status={txn.paymentStatus} variant={statusVariant(txn.paymentStatus)} />
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '12px' }}>
                      {txn.createdAt ? formatDate(txn.createdAt) : '—'}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={reconcileMutation.isPending}
                          onClick={() => reconcileMutation.mutate(txn.orderId)}
                        >
                          <RefreshCw size={13} /> Reconcile
                        </Button>
                        {canRefund && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => {
                              setTarget(txn);
                              setReason(txn.paymentStatus === 'REFUND_REQUIRED' ? 'Late capture auto-flagged for refund' : '');
                            }}
                          >
                            <RotateCcw size={13} /> Refund
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={Boolean(target)}
        onClose={() => { if (!refundMutation.isPending) setTarget(null); }}
        title={`Refund Order ${target?.orderId || ''}`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            This will submit a Razorpay refund for up to{' '}
            <strong style={{ color: 'var(--text-strong)' }}>{formatCurrency(target?.grossPaise || 0)}</strong>.
            The order is atomically locked before calling Razorpay to prevent duplicate refunds.
          </p>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
              Reason (required for audit log)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Late payment after cancellation"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                fontSize: '14px',
              }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Button variant="outline" size="sm" onClick={() => setTarget(null)} disabled={refundMutation.isPending}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmRefund} disabled={refundMutation.isPending}>
              {refundMutation.isPending ? 'Processing...' : 'Confirm Refund'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
