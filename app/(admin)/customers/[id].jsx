import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { useToast } from '../../../src/components/common/Toast';
import { ArrowLeft, User, Phone, Mail, MapPin, CreditCard, ShoppingBag, ShieldAlert } from 'lucide-react';

export default function CustomerProfilePage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addToast } = useToast();

  const [status, setStatus] = useState('ACTIVE');
  const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);

  const customer = {
    id: id || 'cust-101',
    name: 'Priya Sundaram',
    phone: '+91 98888 12345',
    email: 'priya.sundaram@gmail.com',
    city: 'Hyderabad',
    loyaltyTier: 'Gold Member',
    joinedAt: '2026-01-12T00:00:00Z',
    lifetimeSpendPaise: 845000,
    addresses: [
      { id: 'addr-1', type: 'HOME', text: 'Flat 402, Aditya Empress Towers, Shaikpet, Hyderabad 500008', isDefault: true },
      { id: 'addr-2', type: 'WORK', text: 'Building 12B, Mindspace IT Park, Madhapur, Hyderabad 500081' },
    ],
    orders: [
      { id: 'MAC-2026-00125', date: '2026-11-09T14:40:00Z', items: 'High-Protein Chicken Bowl, Avocado Detox', total: 56290, status: 'PREPARING' },
      { id: 'MAC-2026-00094', date: '2026-11-05T12:30:00Z', items: 'Keto Paneer Tikka Salad', total: 32900, status: 'DELIVERED' },
      { id: 'MAC-2026-00072', date: '2026-10-28T19:15:00Z', items: 'Salmon Quinoa Bowl', total: 48900, status: 'DELIVERED' },
    ],
    maskedPaymentMethods: [
      { id: 'pm-1', type: 'UPI', detail: 'priya.sundaram@okaxis', isDefault: true },
      { id: 'pm-2', type: 'Card', detail: 'HDFC Bank Visa ending in **** 4912' },
    ],
  };

  const handleToggleStatus = (reason) => {
    const nextStatus = status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setStatus(nextStatus);
    addToast({
      type: 'info',
      title: 'Account Status Updated',
      message: `Customer account is now ${nextStatus}. Reason logged.`,
    });
    setIsSuspendModalOpen(false);
  };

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
                {customer.name}
              </h1>
              <StatusBadge variant={status === 'ACTIVE' ? 'success' : 'danger'}>
                {status}
              </StatusBadge>
            </div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Customer #{customer.id} • Joined on {formatDate(customer.joinedAt, 'date')}
            </span>
          </div>
        </div>

        <Button
          variant={status === 'ACTIVE' ? 'danger' : 'secondary'}
          onClick={() => setIsSuspendModalOpen(true)}
        >
          {status === 'ACTIVE' ? 'Suspend Account' : 'Reactivate Account'}
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Order History */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingBag size={18} color="var(--pink-700)" /> Customer Order History
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '8px 0' }}>ORDER ID</th>
                  <th style={{ padding: '8px 0' }}>DATE</th>
                  <th style={{ padding: '8px 0' }}>ITEMS</th>
                  <th style={{ padding: '8px 0', textAlign: 'right' }}>TOTAL</th>
                  <th style={{ padding: '8px 0', textAlign: 'right' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {customer.orders.map((o) => (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 0', fontWeight: 600, color: 'var(--pink-700)' }}>{o.id}</td>
                    <td style={{ padding: '12px 0', color: 'var(--text-muted)' }}>{formatDate(o.date, 'date')}</td>
                    <td style={{ padding: '12px 0' }}>{o.items}</td>
                    <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: 600 }}>{formatCurrency(o.total)}</td>
                    <td style={{ padding: '12px 0', textAlign: 'right' }}>
                      <StatusBadge variant={o.status === 'DELIVERED' ? 'success' : 'info'}>
                        {o.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Delivery Addresses */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} color="var(--pink-700)" /> Saved Addresses
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {customer.addresses.map((addr) => (
                <div key={addr.id} style={{ padding: '12px', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--pink-700)' }}>
                      {addr.type}
                    </span>
                    {addr.isDefault && (
                      <span style={{ fontSize: '10px', backgroundColor: 'var(--pink-50)', color: 'var(--pink-700)', padding: '1px 6px', borderRadius: '4px' }}>
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '13px', marginTop: '4px' }}>{addr.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Info: Lifetime Spend & Masked Payments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>LIFETIME SPEND</div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--pink-700)', marginTop: '4px' }}>
              {formatCurrency(customer.lifetimeSpendPaise)}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Tier: <strong>{customer.loyaltyTier}</strong>
            </div>
          </div>

          {/* Masked Payment Tokens (PCI SAQ-A compliant) */}
          <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={16} /> Masked Payment Tokens
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              {customer.maskedPaymentMethods.map((pm) => (
                <div key={pm.id} style={{ padding: '8px 12px', backgroundColor: 'var(--surface-alt)', borderRadius: '6px' }}>
                  <div style={{ fontWeight: 600 }}>{pm.type}: {pm.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isSuspendModalOpen}
        onClose={() => setIsSuspendModalOpen(false)}
        title={status === 'ACTIVE' ? 'Suspend Customer Account?' : 'Reactivate Account?'}
        description="Suspending an account temporarily disables their ability to place new orders or redeem loyalty wallet balances."
        confirmLabel={status === 'ACTIVE' ? 'Suspend Account' : 'Reactivate Account'}
        confirmVariant={status === 'ACTIVE' ? 'danger' : 'primary'}
        requireReason={true}
        onConfirm={handleToggleStatus}
      />
    </div>
  );
}

