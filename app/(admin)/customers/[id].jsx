import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customersService, ordersService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { Button } from '../../../src/components/common/Button';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { PageHeader } from '../../../src/components/common/PageHeader';
import { useToast } from '../../../src/components/common/Toast';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  ShoppingBag,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';

export default function CustomerProfilePage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const { data: customerData, isLoading } = useQuery({
    queryKey: ['customerDetail', id],
    queryFn: () => customersService.getCustomerById(id || 'cust-101'),
  });

  const { data: customerOrdersData } = useQuery({
    queryKey: ['customerOrders', id],
    queryFn: () => ordersService.getOrders({ search: customerData?.data?.name, limit: 5 }),
    enabled: !!customerData?.data,
  });

  const customer = customerData?.data;
  const orders = customerOrdersData?.data || [];

  const updateStatusMutation = useMutation({
    mutationFn: (reason) => {
      const nextStatus = customer.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      return customersService.updateCustomerStatus(customer.id, { status: nextStatus, reason });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries(['customerDetail', id]);
      queryClient.invalidateQueries(['customersList']);
      addToast({
        type: 'info',
        title: 'Account Status Updated',
        message: `Customer account status is now ${res.data.status}. Reason logged.`,
      });
      setIsStatusModalOpen(false);
    },
  });

  if (isLoading || !customer) {
    return <div style={{ padding: '24px' }}>Loading customer profile...</div>;
  }

  const isSuspended = customer.status === 'SUSPENDED';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <PageHeader
        title={customer.name}
        subtitle={`Customer ID: ${customer.id} • Registered in ${customer.cityName}`}
        breadcrumbs={[
          { label: 'Customers', href: '/customers' },
          { label: customer.name },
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
          <img
            src={customer.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'}
            alt={customer.name}
            style={{ width: '64px', height: '64px', borderRadius: '999px', objectFit: 'cover' }}
          />
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-strong, #1F1A1D)' }}>
              {customer.name}
            </h2>
            <StatusBadge variant={isSuspended ? 'danger' : 'success'}>
              {customer.status}
            </StatusBadge>
          </div>
        </div>

        <div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>Contact Information</span>
          <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{customer.phone}</div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)' }}>{customer.email}</div>
        </div>

        <div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>Lifetime Metrics</span>
          <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--pink-700, #BA0F5E)', marginTop: '4px' }}>
            {formatCurrency(customer.totalSpentPaise)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>
            {customer.totalOrders} total completed orders
          </div>
        </div>
      </div>

      {/* Grid: Delivery Addresses & Masked Payments */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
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
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Verified Delivery Addresses</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
                  {addr.line1}, {addr.city} {addr.postalCode}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Masked Payments */}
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
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Saved Payment Methods</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid var(--border, #EDE3E8)',
                backgroundColor: 'var(--surface-alt, #FFFBFC)',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '13px' }}>UPI VPA (Razorpay Tokenized)</div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)', marginTop: '4px' }}>
                {customer.email.split('@')[0]}@okhdfcbank
              </div>
            </div>
            <div
              style={{
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid var(--border, #EDE3E8)',
                backgroundColor: 'var(--surface-alt, #FFFBFC)',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '13px' }}>Visa Debit (Masked Token)</div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted, #6E636A)', marginTop: '4px' }}>
                •••• •••• •••• 4242 (Expires 08/28)
              </div>
            </div>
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
              {orders.map((o) => (
                <tr
                  key={o.id}
                  style={{ borderBottom: '1px solid var(--border, #EDE3E8)', cursor: 'pointer' }}
                  onClick={() => router.push(`/orders/${o.id}`)}
                >
                  <td style={{ padding: '12px', fontWeight: 600, color: 'var(--pink-700, #BA0F5E)' }}>{o.id}</td>
                  <td style={{ padding: '12px' }}>{o.kitchenName}</td>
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
