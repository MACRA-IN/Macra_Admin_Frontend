import React from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../src/auth/AuthContext';
import { financeService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { KpiCard } from '../../../src/components/common/KpiCard';
import { Button } from '../../../src/components/common/Button';
import { IndianRupee, ArrowRight, ShieldCheck, Scale, RefreshCcw, FileText } from 'lucide-react';

export default function FinanceOverviewPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();

  const { data } = useQuery({
    queryKey: ['reconciliationSummary', activeCityId],
    queryFn: () => financeService.getReconciliation(activeCityId),
  });

  const summary = data?.data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Financial Control & Settlements
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Reconcile payments, process supervisor refunds, and verify gateway settlement payouts.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            onClick={() => router.push('/finance/transactions')}
          >
            Transactions Ledger
          </Button>
          <Button
            variant="primary"
            leftIcon={<Scale size={16} />}
            onClick={() => router.push('/finance/reconciliation')}
          >
            6-Way Reconciliation View
          </Button>
        </div>
      </div>

      {/* Financial Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <KpiCard
          title="Gross Order Value (GOV)"
          value={formatCurrency(summary?.grossOrderValuePaise || 0)}
          delta={12.4}
          periodLabel="NEEDS FINANCE APPROVAL"
        />
        <KpiCard
          title="Promotional Discounts"
          value={formatCurrency(summary?.totalDiscountsPaise || 0)}
          periodLabel="Funded by Macra"
        />
        <KpiCard
          title="Processed Refunds"
          value={formatCurrency(summary?.customerRefundsPaise || 0)}
          periodLabel="Razorpay instant refunds"
        />
        <KpiCard
          title="Net Bank Settlement"
          value={formatCurrency(summary?.bankSettlementReceivedPaise || 0)}
          delta={8.9}
          periodLabel="T+2 Payout credited"
        />
      </div>

      {/* Navigation Quick Links to Sub-Modules */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
        <div
          onClick={() => router.push('/finance/reconciliation')}
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <Scale size={28} color="var(--pink-700)" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-strong)' }}>
            6-Way Automated Reconciliation
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
            Multi-tier comparison between Order Cart Total, Razorpay captures, fee deductions, and bank UTR settlements.
          </p>
          <div style={{ marginTop: '16px', color: 'var(--pink-700)', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Open Reconciliation <ArrowRight size={14} />
          </div>
        </div>

        <div
          onClick={() => router.push('/finance/transactions')}
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <FileText size={28} color="var(--pink-700)" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-strong)' }}>
            Gateway Transactions Ledger
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
            Inspect raw Razorpay payment identifiers, method breakdowns (UPI / Cards), and merchant fee deductions.
          </p>
          <div style={{ marginTop: '16px', color: 'var(--pink-700)', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View Ledger <ArrowRight size={14} />
          </div>
        </div>

        <div
          onClick={() => router.push('/finance/refunds')}
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <RefreshCcw size={28} color="var(--pink-700)" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-strong)' }}>
            Refunds & Dispute Queue
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
            Process customer refunds subject to role approval limits (Support: ₹500, Ops: ₹2,000, Finance: Unlimited).
          </p>
          <div style={{ marginTop: '16px', color: 'var(--pink-700)', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Open Queue <ArrowRight size={14} />
          </div>
        </div>
      </div>
    </div>
  );
}

