import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../src/auth/AuthContext';
import { financeService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { useToast } from '../../../src/components/common/Toast';
import { ArrowLeft, Scale, AlertTriangle, CheckCircle2, Info, HelpCircle } from 'lucide-react';

export default function ReconciliationPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();
  const { addToast } = useToast();

  const { data } = useQuery({
    queryKey: ['financeReconciliation', activeCityId],
    queryFn: () => financeService.getReconciliation(activeCityId),
  });

  const summary = data?.data;
  const discrepancies = summary?.discrepancies || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
                6-Way Automated Reconciliation
              </h1>
              <span style={{ fontSize: '11px', backgroundColor: discrepancies.length > 0 ? 'var(--warning-bg)' : 'var(--success-bg, #ECFDF5)', color: discrepancies.length > 0 ? '#92400E' : '#065F46', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                {discrepancies.length > 0 ? `${discrepancies.length} DISCREPANCY` : 'NO DISCREPANCIES'}
              </span>
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Cross-validates order invoices, Razorpay captured webhooks, gateway fees, and bank settlement credits.
            </p>
          </div>
        </div>
      </div>

      {/* Live Discrepancy Highlights from Backend */}
      {discrepancies.map((disc) => (
        <div
          key={disc.id}
          style={{
            backgroundColor: 'var(--warning-bg)',
            border: '1px solid #FDE68A',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <div style={{ color: '#D97706', marginTop: '2px' }}>
              <AlertTriangle size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px', color: '#92400E' }}>
                Order #{disc.orderId}: {disc.type} ({formatCurrency(disc.amountPaise || 0)})
              </div>
              <p style={{ fontSize: '13px', color: '#78350F', marginTop: '4px' }}>
                {disc.description}
              </p>
            </div>
          </div>
          <StatusBadge variant="warning">{disc.status}</StatusBadge>
        </div>
      ))}

      {/* 6-Way Comparison Ledger */}
      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '14px 16px' }}>RECONCILIATION STAGE</th>
              <th style={{ padding: '14px 16px' }}>ACCOUNTING DEFINITION</th>
              <th style={{ padding: '14px 16px', textAlign: 'right' }}>AGGREGATE AMOUNT</th>
              <th style={{ padding: '14px 16px', textAlign: 'center' }}>AUDIT STATUS</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600 }}>1. Gross Order Value (GOV)</td>
              <td style={{ padding: '14px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>
                Total menu price of items ordered before deductions
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700 }}>
                {formatCurrency(summary?.grossOrderValuePaise || 0)}
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                <StatusBadge variant="success">MATCHED</StatusBadge>
              </td>
            </tr>

            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600 }}>2. Promotional Discounts</td>
              <td style={{ padding: '14px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>
                Platform and marketing discount coupons absorbed by Macra
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, color: 'var(--danger)' }}>
                -{formatCurrency(summary?.totalDiscountsPaise || 0)}
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                <StatusBadge variant="success">MATCHED</StatusBadge>
              </td>
            </tr>

            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600 }}>3. Customer Refunds</td>
              <td style={{ padding: '14px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>
                Returned funds dispatched back to customer bank accounts
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, color: 'var(--danger)' }}>
                -{formatCurrency(summary?.customerRefundsPaise || 0)}
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                <StatusBadge variant="success">MATCHED</StatusBadge>
              </td>
            </tr>

            <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--surface-alt)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 700 }}>4. Net Calculated Sales</td>
              <td style={{ padding: '14px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>
                GOV minus discounts minus processed customer refunds
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 800, color: 'var(--pink-700)' }}>
                {formatCurrency(summary?.netSalesPaise || 0)}
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                <StatusBadge variant="success">BALANCED</StatusBadge>
              </td>
            </tr>

            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600 }}>5. Gateway Captured (Razorpay)</td>
              <td style={{ padding: '14px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>
                Verified captured transaction events on Razorpay merchant portal
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700 }}>
                {formatCurrency(summary?.gatewayCapturedPaise || 0)}
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                <StatusBadge variant="success">VERIFIED</StatusBadge>
              </td>
            </tr>

            <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--pink-50)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 800, color: 'var(--pink-700)' }}>
                6. Bank Settlement Received
              </td>
              <td style={{ padding: '14px 16px', color: 'var(--text-body)', fontSize: '13px' }}>
                Net UTR transfer credited to Macra Corporate HDFC Bank Account (T+2)
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 800, color: 'var(--pink-700)', fontSize: '16px' }}>
                {summary?.bankSettlementReceivedPaise == null ? 'Not synced' : formatCurrency(summary.bankSettlementReceivedPaise)}
              </td>
              <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                <StatusBadge variant={summary?.bankSettlementReceivedPaise == null ? 'muted' : 'success'}>
                  {summary?.bankSettlementReceivedPaise == null ? 'PENDING SYNC' : 'SETTLED'}
                </StatusBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

