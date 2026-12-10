import React from 'react';
import { useRouter } from 'expo-router';
import { Button } from '../../../src/components/common/Button';
import { NotConnectedNotice } from '../../../src/components/common/NotConnectedNotice';
import { ArrowLeft } from 'lucide-react';

export default function RefundsPage() {
  const router = useRouter();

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

      <NotConnectedNotice
        feature="Refund approval queue"
        detail="Refund totals appear on the Reconciliation summary, while an admin refund queue endpoint has not been connected yet."
      />

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>REFUND ID</th>
              <th style={{ padding: '12px 16px' }}>ORDER ID</th>
              <th style={{ padding: '12px 16px' }}>CUSTOMER</th>
              <th style={{ padding: '12px 16px' }}>AMOUNT</th>
              <th style={{ padding: '12px 16px' }}>REASON &amp; INITIATOR</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={6} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No refund queue endpoint connected.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

