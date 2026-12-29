import React from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../src/auth/AuthContext';
import { financeService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { KpiCard } from '../../../src/components/common/KpiCard';
import { AnimatedNumber } from '../../../src/components/common/AnimatedNumber';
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
            Financial overview
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Reconcile payments, track cash on delivery collection and settlement, and process refunds
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Button
            variant="outline"
            onClick={() => router.push('/finance/cod')}
          >
            Cash on Delivery
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push('/finance/transactions')}
          >
            Transactions
          </Button>
          <Button
            variant="primary"
            leftIcon={<Scale size={15} />}
            onClick={() => router.push('/finance/reconciliation')}
          >
            Reconciliation
          </Button>
        </div>
      </div>

      {/* Financial Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <KpiCard
          title="Gross Order Value (GOV)"
          value={<AnimatedNumber value={summary?.grossOrderValuePaise ?? 0} formatter={formatCurrency} />}
          periodLabel={`${summary?.capturedOrdersCount ?? 0} paid & COD orders`}
        />
        <KpiCard
          title="Promotional Discounts"
          value={<AnimatedNumber value={summary?.totalDiscountsPaise ?? 0} formatter={formatCurrency} />}
          periodLabel="Coupons absorbed"
        />
        <KpiCard
          title="Processed Refunds"
          value={<AnimatedNumber value={summary?.customerRefundsPaise ?? 0} formatter={formatCurrency} />}
          periodLabel="Razorpay refunds"
        />
        <KpiCard
          title="COD Cash Collected"
          value={<AnimatedNumber value={summary?.codCollectedPaise ?? 0} formatter={formatCurrency} />}
          periodLabel={`${summary?.codCollectedCount ?? 0} orders · ${formatCurrency(summary?.codSettledPaise ?? 0)} settled`}
        />
      </div>

      {/* Navigation Quick Links to Sub-Modules */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div
          onClick={() => router.push('/finance/reconciliation')}
          style={{
            backgroundColor: 'var(--surface, #FFFFFF)',
            border: '1px solid var(--border, #E5E7EB)',
            borderRadius: 'var(--radius-md, 12px)',
            padding: '20px',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
            transition: 'border-color 0.15s ease',
          }}
        >
          <Scale size={24} color="var(--text-strong, #111827)" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
            Payment reconciliation
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted, #6B7280)', marginTop: '4px', lineHeight: '1.4' }}>
            Multi-tier comparison between order cart totals, Razorpay captures, fee deductions, and bank UTR settlements.
          </p>
          <div style={{ marginTop: '16px', color: 'var(--pink-700, #BA0F5E)', fontWeight: 600, fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Open reconciliation <ArrowRight size={14} />
          </div>
        </div>

        <div
          onClick={() => router.push('/finance/transactions')}
          style={{
            backgroundColor: 'var(--surface, #FFFFFF)',
            border: '1px solid var(--border, #E5E7EB)',
            borderRadius: 'var(--radius-md, 12px)',
            padding: '20px',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
            transition: 'border-color 0.15s ease',
          }}
        >
          <FileText size={24} color="var(--text-strong, #111827)" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
            Gateway transactions
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted, #6B7280)', marginTop: '4px', lineHeight: '1.4' }}>
            Inspect raw Razorpay payment identifiers, method breakdowns (UPI / Cards), and merchant fee deductions.
          </p>
          <div style={{ marginTop: '16px', color: 'var(--pink-700, #BA0F5E)', fontWeight: 600, fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            View ledger <ArrowRight size={14} />
          </div>
        </div>

        <div
          onClick={() => router.push('/finance/refunds')}
          style={{
            backgroundColor: 'var(--surface, #FFFFFF)',
            border: '1px solid var(--border, #E5E7EB)',
            borderRadius: 'var(--radius-md, 12px)',
            padding: '20px',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
            transition: 'border-color 0.15s ease',
          }}
        >
          <RefreshCcw size={24} color="var(--text-strong, #111827)" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
            Refunds & disputes
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted, #6B7280)', marginTop: '4px', lineHeight: '1.4' }}>
            Process customer refunds subject to role approval limits (Support: ₹500, Ops: ₹2,000, Finance: Unlimited).
          </p>
          <div style={{ marginTop: '16px', color: 'var(--pink-700, #BA0F5E)', fontWeight: 600, fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Open queue <ArrowRight size={14} />
          </div>
        </div>
      </div>
    </div>
  );
}

