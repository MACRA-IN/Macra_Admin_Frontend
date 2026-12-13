import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customersService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDateTime } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { useToast } from '../../../src/components/common/Toast';
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  ShieldAlert,
} from 'lucide-react';

function initialsFor(name) {
  return String(name || 'C')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'C';
}

export default function CustomerProfilePage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const { data: customerData, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['customerDetail', id],
    queryFn: () => customersService.getCustomerById(id),
    enabled: Boolean(id),
  });

  const customer = customerData?.data;
  const orders = customer?.recentOrders || [];
  const paymentTransactions = customer?.paymentTransactions || [];

  const updateStatusMutation = useMutation({
    mutationFn: (reason) => {
      const nextStatus = customer.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      return customersService.updateCustomerStatus(customer.id, { status: nextStatus, reason });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['customerDetail', id] });
      queryClient.invalidateQueries({ queryKey: ['customersList'] });
      addToast({
        type: 'info',
        title: 'Account Status Updated',
        message: `Customer account status is now ${res.data.status}. Reason logged.`,
      });
      setIsStatusModalOpen(false);
    },
    onError: (err) => {
      addToast({
        type: 'error',
        title: 'Action Not Supported',
        message: err?.message || 'Could not update customer status.',
      });
    },
  });

  if (isLoading) {
    return <div style={{ padding: '24px' }}>Loading customer profile...</div>;
  }

  if (isError || !customer) {
    return (
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-strong, #1F1A1D)' }}>
          Could not load customer profile
        </h2>
        <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6E636A)' }}>
          {error?.message || 'Customer details could not be loaded. Please try again.'}
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant="primary" onClick={() => refetch()}>Retry</Button>
          <Button variant="outline" onClick={() => router.push('/customers')}>Back to Customers</Button>
        </div>
      </div>
    );
  }

  const isSuspended = customer.status === 'SUSPENDED';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <PageHeader
        title={customer.name || customer.phone || 'Customer'}
        subtitle={`Customer ID: ${customer.id}${customer.cityName ? ` • Registered in ${customer.cityName}` : ''}`}
        breadcrumbs={[
          { label: 'Customers', href: '/customers' },
          { label: customer.name || customer.phone || customer.id },
        ]}
        actions={
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button
              variant={isSuspended ? 'primary' : 'outline'}
              style={isSuspended ? {} : { color: 'var(--danger, #DC2626)', borderColor: 'var(--danger, #DC2626)' }}
              leftIcon={<ShieldAlert size={16} />}
              onClick={() => setIsStatusModalOpen(true)}
            >
              {isSuspended ? 'Reactivate Account' : 'Suspend Account'}
            </Button>
          </div>
        }
      />

      {/* Profile Overview Card */}
      <div
        style={{
          backgroundColor: 'var(--surface, #FFFFFF)',
          border: '1px solid var(--border, #EDE3E8)',
          borderRadius: 'var(--radius-lg, 16px)',
          padding: '24px',
          boxShadow: 'var(--shadow-card)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {customer.avatar ? (
            <img
              src={customer.avatar}
              alt={customer.name || 'Customer'}
              style={{ width: '64px', height: '64px', borderRadius: '999px', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '999px',
                backgroundColor: 'var(--pink-50, #FFF1F7)',
                color: 'var(--pink-700, #BA0F5E)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '20px',
                flexShrink: 0,
              }}
            >
              {initialsFor(customer.name || customer.phone)}
            </div>
          )}
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-strong, #1F1A1D)' }}>
              {customer.name || 'Unnamed Customer'}
            </h2>
            <StatusBadge variant={isSuspended ? 'danger' : 'success'}>
              {customer.status}
            </StatusBadge>
          </div>
        </div>

        <div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>Contact Information</span>
          <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{customer.phone || '—'}</div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)' }}>{customer.email || 'No email added'}</div>
        </div>

        <div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>Lifetime Metrics</span>
          <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--pink-700, #BA0F5E)', marginTop: '4px' }}>
            {formatCurrency(customer.totalSpentPaise)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>
            {customer.totalOrders} total orders
          </div>
        </div>
      </div>

      {/* Grid: Delivery Addresses & Payment Transactions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {/* Addresses */}
        <section
          style={{
            backgroundColor: 'var(--surface, #FFFFFF)',
            border: '1px solid var(--border, #EDE3E8)',
            borderRadius: 'var(--radius-lg, 16px)',
            padding: '20px',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <MapPin size={18} color="var(--pink-500, #FF2B85)" />
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Saved Delivery Addresses</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(!customer.addresses || customer.addresses.length === 0) && (
              <div style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)' }}>
                No delivery addresses saved yet.
              </div>
            )}
            {customer.addresses?.map((addr) => (
              <div
                key={addr.id}
                style={{
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid var(--border, #EDE3E8)',
                  backgroundColor: 'var(--surface-alt, #FFFBFC)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px' }}>{addr.label}</span>
                  {addr.isDefault && (
                    <span style={{ fontSize: '11px', color: 'var(--pink-700, #BA0F5E)', fontWeight: 700 }}>
                      DEFAULT
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)', marginTop: '4px' }}>
                  {[addr.line1, addr.city, addr.postalCode].filter(Boolean).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Payments */}
        <section
          style={{
            backgroundColor: 'var(--surface, #FFFFFF)',
            border: '1px solid var(--border, #EDE3E8)',
            borderRadius: 'var(--radius-lg, 16px)',
            padding: '20px',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <CreditCard size={18} color="var(--pink-500, #FF2B85)" />
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Recent Payment Transactions</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {paymentTransactions.length === 0 && (
              <div style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)' }}>
                No payment transactions recorded yet. Saved card/UPI tokens are handled by Razorpay Checkout and are not stored on Macra servers.
              </div>
            )}
            {paymentTransactions.map((tx) => (
              <div
                key={tx.id}
                style={{
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid var(--border, #EDE3E8)',
                  backgroundColor: 'var(--surface-alt, #FFFBFC)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px' }}>
                    {tx.orderId} · {(tx.paymentMethod || tx.provider || 'Online').toUpperCase()}
                  </span>
                  <StatusBadge variant={['CAPTURED', 'COLLECTED'].includes(tx.status) ? 'success' : ['FAILED', 'COLLECTION_FAILED', 'CANCELLED'].includes(tx.status) ? 'danger' : 'info'}>
                    {tx.status}
                  </StatusBadge>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)', marginTop: '4px' }}>
                  {formatCurrency(tx.amountPaise)}
                  {tx.providerPaymentId ? ` · ${tx.providerPaymentId}` : ''}
                  {tx.createdAt ? ` · ${formatDateTime(tx.createdAt)}` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Orders History Table */}
      <section
        style={{
          backgroundColor: 'var(--surface, #FFFFFF)',
          border: '1px solid var(--border, #EDE3E8)',
          borderRadius: 'var(--radius-lg, 16px)',
          padding: '20px',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={18} color="var(--pink-500, #FF2B85)" />
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Order History</h3>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border, #EDE3E8)', textAlign: 'left', color: 'var(--text-muted, #6E636A)' }}>
                <th style={{ padding: '8px 12px' }}>Order ID</th>
                <th style={{ padding: '8px 12px' }}>Kitchen Hub</th>
                <th style={{ padding: '8px 12px' }}>Amount</th>
                <th style={{ padding: '8px 12px' }}>Status</th>
                <th style={{ padding: '8px 12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '16px 12px', textAlign: 'center', color: 'var(--text-muted, #6E636A)' }}>
                    No orders placed yet.
                  </td>
                </tr>
              )}
              {orders.map((o) => (
                <tr
                  key={o.id}
                  style={{ borderBottom: '1px solid var(--border, #EDE3E8)', cursor: 'pointer' }}
                  onClick={() => router.push(`/orders/${o.id}`)}
                >
                  <td style={{ padding: '12px', fontWeight: 600, color: 'var(--pink-700, #BA0F5E)' }}>{o.id}</td>
                  <td style={{ padding: '12px' }}>{o.kitchenName || '—'}</td>
                  <td style={{ padding: '12px', fontWeight: 600 }}>{formatCurrency(o.total)}</td>
                  <td style={{ padding: '12px' }}>
                    <StatusBadge variant={o.status === 'DELIVERED' ? 'success' : o.status === 'CANCELLED' ? 'danger' : 'info'}>
                      {o.status}
                    </StatusBadge>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    <Button size="sm" variant="ghost" onClick={() => router.push(`/orders/${o.id}`)}>
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mandatory Reason Dialog for Account Suspension / Reactivation */}
      <ConfirmDialog
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title={isSuspended ? 'Reactivate Customer Account' : 'Suspend Customer Account'}
        message={`Are you sure you want to ${isSuspended ? 'reactivate' : 'suspend'} ${customer.name}? This action will immediately update their ordering ability and log an audit entry.`}
        confirmLabel={isSuspended ? 'Confirm Reactivation' : 'Confirm Suspension'}
        requireReason={true}
        onConfirm={(reason) => updateStatusMutation.mutate(reason)}
        isLoading={updateStatusMutation.isPending}
        danger={!isSuspended}
      />
    </div>
  );
}
