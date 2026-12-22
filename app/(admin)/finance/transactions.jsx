import React from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../src/auth/AuthContext';
import { financeService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ArrowLeft, CreditCard, Download } from 'lucide-react';
import { exportToCsv } from '../../../src/utils/csv';

export default function TransactionsLedgerPage() {
  const router = useRouter();
  const { activeCityId } = useAuth();

  const { data } = useQuery({
    queryKey: ['financeTransactions', activeCityId],
    queryFn: () => financeService.getTransactions(activeCityId),
  });

  const transactions = data?.data || [];

  const handleExport = () => {
    const rows = transactions.map((tx) => ({
      ...tx,
      createdAtIst: formatDate(tx.createdAt),
    }));
    exportToCsv('macra-transactions-ledger', rows, [
      { key: 'id', label: 'Txn ID' },
      { key: 'orderId', label: 'Order ID' },
      { key: 'customerName', label: 'Customer' },
      { key: 'grossPaise', label: 'Gross (Paise)' },
      { key: 'gatewayFeePaise', label: 'Fee (Paise)' },
      { key: 'netPaise', label: 'Net (Paise)' },
      { key: 'paymentStatus', label: 'Status' },
      { key: 'paymentMethod', label: 'Method' },
      { key: 'razorpayPaymentId', label: 'Razorpay ID' },
      { key: 'createdAtIst', label: 'Date & Time (IST)' },
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
              Gateway Transactions Ledger
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Detailed transaction records with Razorpay IDs and gateway fee deductions.
            </p>
          </div>
        </div>

        <Button variant="outline" leftIcon={<Download size={16} />} onClick={handleExport}>
          Export Ledger
        </Button>
      </div>

      <div style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>TXN ID</th>
              <th style={{ padding: '12px 16px' }}>ORDER ID</th>
              <th style={{ padding: '12px 16px' }}>CUSTOMER</th>
              <th style={{ padding: '12px 16px' }}>GROSS VALUE</th>
              <th style={{ padding: '12px 16px' }}>GATEWAY FEE (2%+GST)</th>
              <th style={{ padding: '12px 16px' }}>NET COLLECTED</th>
              <th style={{ padding: '12px 16px' }}>PAYMENT STATUS</th>
              <th style={{ padding: '12px 16px' }}>RAZORPAY ID</th>
              <th style={{ padding: '12px 16px' }}>DATE & TIME (IST)</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>{tx.id}</td>
                <td style={{ padding: '12px 16px', color: 'var(--pink-700)', fontWeight: 600 }}>{tx.orderId}</td>
                <td style={{ padding: '12px 16px' }}>{tx.customerName}</td>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>{formatCurrency(tx.grossPaise)}</td>
                <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{tx.gatewayFeePaise == null ? '—' : formatCurrency(tx.gatewayFeePaise)}</td>
                <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--success)' }}>{tx.netPaise == null ? '—' : formatCurrency(tx.netPaise)}</td>
                <td style={{ padding: '12px 16px' }}>
                  <StatusBadge
                    variant={
                      tx.paymentStatus === 'CAPTURED' || tx.paymentStatus === 'COLLECTED'
                        ? 'success'
                        : tx.paymentStatus === 'CANCELLED' || tx.paymentStatus === 'FAILED'
                        ? 'error'
                        : 'info'
                    }
                  >
                    {tx.paymentStatus}
                  </StatusBadge>
                </td>
                <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--text-muted)' }}>
                  {tx.razorpayPaymentId
                    ? tx.razorpayPaymentId
                    : String(tx.paymentMethod || '').toUpperCase() === 'COD'
                    ? 'Cash on Delivery (No Gateway ID)'
                    : '—'}
                </td>
                <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {formatDate(tx.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

