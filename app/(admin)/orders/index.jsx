import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/auth/AuthContext';
import { ordersService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { exportToCsv } from '../../../src/utils/csv';
import { DataTable } from '../../../src/components/tables/DataTable';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { Input } from '../../../src/components/forms/Input';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { useToast } from '../../../src/components/common/Toast';
import {
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_VARIANTS,
} from '../../../src/config/orderStatus';
import { Search, Download, AlertTriangle, Eye, Ban } from 'lucide-react';

export default function OrdersIndexPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { activeCityId, user } = useAuth();
  const { addToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isDelayedOnly, setIsDelayedOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);

  // Cancellation modal state
  const [cancelModalOrder, setCancelModalOrder] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['ordersList', activeCityId, statusFilter, isDelayedOnly, search, page],
    queryFn: () =>
      ordersService.getOrders({
        cityId: activeCityId,
        status: statusFilter,
        isDelayed: isDelayedOnly,
        search,
        page,
        limit: 10,
      }),
  });

  const cancelMutation = useMutation({
    mutationFn: ({ orderId, reason }) =>
      ordersService.cancelOrder(orderId, reason, `${user?.firstName} ${user?.lastName}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['ordersList']);
      queryClient.invalidateQueries(['dashboardMetrics']);
      addToast({
        type: 'success',
        title: 'Order Cancelled',
        message: `Order ${res.data.id} cancelled and refund initiated.`,
      });
      setCancelModalOrder(null);
    },
    onError: (err) => {
      addToast({
        type: 'danger',
        title: 'Cancellation Failed',
        message: err.message,
      });
    },
  });

  const orders = data?.data || [];
  const meta = data?.meta || { total: 0, totalPages: 1 };

  const handleExportCsv = () => {
    const exportData = orders.map((o) => ({
      id: o.id,
      customer: o.customerName,
      phone: o.customerPhone,
      city: o.cityName,
      kitchen: o.kitchenName,
      status: o.status,
      totalRupees: (o.total / 100).toFixed(2),
      createdAt: formatDate(o.createdAt),
      address: o.deliveryAddress,
    }));

    exportToCsv('macra-orders-export', exportData, [
      { key: 'id', label: 'Order ID' },
      { key: 'customer', label: 'Customer Name' },
      { key: 'phone', label: 'Phone' },
      { key: 'city', label: 'City' },
      { key: 'kitchen', label: 'Cloud Kitchen' },
      { key: 'status', label: 'Order Status' },
      { key: 'totalRupees', label: 'Total Amount (₹)' },
      { key: 'createdAt', label: 'Placed At (IST)' },
      { key: 'address', label: 'Delivery Address' },
    ]);
  };

  const columns = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontWeight: 700, color: 'var(--pink-700)' }}>{val}</span>
          {row.isDelayed && (
            <span
              title="Delayed Order SLA Breach"
              style={{
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger)',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              DELAYED
            </span>
          )}
        </div>
      ),
    },
    { key: 'customerName', label: 'Customer', sortable: true },
    { key: 'kitchenName', label: 'Kitchen' },
    {
      key: 'total',
      label: 'Total',
      sortable: true,
      render: (val) => <span style={{ fontWeight: 600 }}>{formatCurrency(val)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <StatusBadge variant={ORDER_STATUS_VARIANTS[val]}>
          {ORDER_STATUS_LABELS[val] || val}
        </StatusBadge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Placed At',
      render: (val) => <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{formatDate(val, 'short')}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => router.push(`/orders/${row.id}`)}
            aria-label="View order detail"
          >
            <Eye size={16} />
          </Button>
          {row.status !== 'CANCELLED' && row.status !== 'DELIVERED' && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCancelModalOrder(row)}
              style={{ color: 'var(--danger)' }}
              aria-label="Cancel order"
            >
              <Ban size={16} />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const filterChips = [
    { id: 'ALL', label: 'All Orders' },
    { id: ORDER_STATUS.PLACED, label: 'Placed' },
    { id: ORDER_STATUS.PREPARING, label: 'Preparing' },
    { id: ORDER_STATUS.READY_FOR_PICKUP, label: 'Ready' },
    { id: ORDER_STATUS.OUT_FOR_DELIVERY, label: 'Out for Delivery' },
    { id: ORDER_STATUS.DELIVERED, label: 'Delivered' },
    { id: ORDER_STATUS.CANCELLED, label: 'Cancelled' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Order Management
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Monitor lifecycle transitions, handle escalations, and dispatch delivery partners.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            leftIcon={<Download size={16} />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filter Chips & Search Bar */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          backgroundColor: 'var(--surface)',
          padding: '16px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          {filterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                setStatusFilter(chip.id);
                setIsDelayedOnly(false);
                setPage(1);
              }}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid',
                borderColor: statusFilter === chip.id && !isDelayedOnly ? 'var(--pink-500)' : 'var(--border)',
                backgroundColor: statusFilter === chip.id && !isDelayedOnly ? 'var(--pink-50)' : 'transparent',
                color: statusFilter === chip.id && !isDelayedOnly ? 'var(--pink-700)' : 'var(--text-body)',
                fontWeight: statusFilter === chip.id && !isDelayedOnly ? 600 : 500,
                fontSize: '13px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {chip.label}
            </button>
          ))}

          {/* Dedicated Delayed Filter Chip */}
          <button
            type="button"
            onClick={() => {
              setIsDelayedOnly(!isDelayedOnly);
              setStatusFilter('ALL');
              setPage(1);
            }}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid',
              borderColor: isDelayedOnly ? 'var(--danger)' : '#FECACA',
              backgroundColor: isDelayedOnly ? 'var(--danger-bg)' : 'transparent',
              color: 'var(--danger)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
            }}
          >
            <AlertTriangle size={14} /> Delayed SLA Orders
          </button>
        </div>

        <div style={{ width: '100%', maxWidth: '400px' }}>
          <Input
            placeholder="Search by Order ID, Customer, Phone or Address..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* Main Table */}
      <DataTable
        columns={columns}
        data={orders}
        isLoading={isLoading}
        currentPage={page}
        totalPages={meta.totalPages}
        totalItems={meta.total}
        pageSize={10}
        onPageChange={setPage}
        onRowClick={(row) => router.push(`/orders/${row.id}`)}
      />

      {/* Reason-Required Order Cancellation Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!cancelModalOrder}
        onClose={() => setCancelModalOrder(null)}
        title={`Cancel Order ${cancelModalOrder?.id}?`}
        description="Cancelling will immediately stop kitchen food preparation and issue a complete refund back to the customer's payment source."
        confirmLabel="Cancel Order & Refund"
        confirmVariant="danger"
        requireReason={true}
        reasonPlaceholder="Specify mandatory operational policy reason (e.g. customer request, out of stock, unserviceable)..."
        isLoading={cancelMutation.isPending}
        onConfirm={(reason) => {
          cancelMutation.mutate({
            orderId: cancelModalOrder.id,
            reason,
          });
        }}
      />
    </div>
  );
}

