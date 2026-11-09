import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { useToast } from '../../../src/components/common/Toast';
import { useAuth } from '../../../src/auth/AuthContext';
import { ArrowLeft, RefreshCcw, Check, X, ShieldAlert } from 'lucide-react';

const INITIAL_REFUNDS = [
  {
    id: 'ref-01',
    orderId: 'MAC-2026-00122',
    customerName: 'Vikram Seth',
    amountPaise: 64690,
    reason: 'Ingredient out of stock in Gachibowli cloud kitchen',
    requestedBy: 'Priya Sharma (Super Admin)',
    status: 'PROCESSED',
    processedAt: '2026-11-09T12:05:00Z',
    gatewayRefundId: 'rfnd_9e8b1a2c',
  },
  {
    id: 'ref-02',
    orderId: 'MAC-2026-00119',
    customerName: 'Rohan Joshi',
    amountPaise: 10000, // ₹100
    reason: 'Dressing spilled in delivery bag - goodwill credit',
    requestedBy: 'Ananya Roy (Support Mgr)',
    status: 'PENDING_APPROVAL',
    processedAt: null,
    gatewayRefundId: null,
  },
];

export default function RefundsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { addToast } = useToast();
  const [refunds, setRefunds] = useState(INITIAL_REFUNDS);
  const [selectedRefund, setSelectedRefund] = useState(null);

  const handleApprove = (refund) => {
    // Check permission & limits
    if (user?.role === 'SUPPORT_MANAGER' && refund.amountPaise > 50000) {
      addToast({ type: 'danger', title: 'Limit Exceeded', message: 'Support Managers can only approve refunds up to ₹500.' });
      return;
    }

    setRefunds(
      refunds.map((r) =>
        r.id === refund.id
          ? {
              ...r,
              status: 'PROCESSED',
              processedAt: new Date().toISOString(),
              gatewayRefundId: `rfnd_${Math.random().toString(36).substring(2, 9)}`,
            }
          : r
      )
    );
    addToast({
      type: 'success',
      title: 'Refund Approved',
      message: `${formatCurrency(refund.amountPaise)} processed via Razorpay.`,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Refunds & Settlement Queue
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Review supervisor refund limits and verify Razorpay gateway bank dispatches.
            </p>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>REFUND ID</th>
              <th style={{ padding: '12px 16px' }}>ORDER ID</th>
              <th style={{ padding: '12px 16px' }}>CUSTOMER</th>
              <th style={{ padding: '12px 16px' }}>AMOUNT</th>
              <th style={{ padding: '12px 16px' }}>REASON & INITIATOR</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {refunds.map((ref) => (
              <tr key={ref.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>{ref.id}</td>
                <td style={{ padding: '12px 16px', color: 'var(--pink-700)', fontWeight: 600 }}>{ref.orderId}</td>
                <td style={{ padding: '12px 16px' }}>{ref.customerName}</td>
                <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--danger)' }}>
                  {formatCurrency(ref.amountPaise)}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ fontSize: '13px' }}>{ref.reason}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>By: {ref.requestedBy}</div>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <StatusBadge variant={ref.status === 'PROCESSED' ? 'success' : 'warning'}>
                    {ref.status}
                  </StatusBadge>
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  {ref.status === 'PENDING_APPROVAL' && (
                    <Button size="sm" variant="primary" onClick={() => handleApprove(ref)}>
                      Approve Refund
                    </Button>
                  )}
                  {ref.status === 'PROCESSED' && (
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {ref.gatewayRefundId}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

