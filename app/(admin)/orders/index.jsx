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
import { Search, Download, AlertTriangle, Star, Calendar, X } from 'lucide-react';

const DATE_PRESETS = [
  { id: 'ALL', label: 'Overall' },
  { id: 'TODAY', label: 'Today' },
  { id: 'YESTERDAY', label: 'Yesterday' },
  { id: 'LAST_7_DAYS', label: 'Last 7 Days' },
  { id: 'LAST_30_DAYS', label: 'Last 30 Days' },
];

export default function OrdersIndexPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { activeCityId, user } = useAuth();
  const { addToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isDelayedOnly, setIsDelayedOnly] = useState(false);
  const [datePeriod, setDatePeriod] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);

  // Cancellation modal state
  const [cancelModalOrder, setCancelModalOrder] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['ordersList', activeCityId, statusFilter, isDelayedOnly, datePeriod, dateFrom, dateTo, search, page],
    queryFn: () =>
      ordersService.getOrders({
        cityId: activeCityId,
        status: statusFilter,
        isDelayed: isDelayedOnly,
        period: datePeriod !== 'ALL' && datePeriod !== 'CUSTOM' ? datePeriod : undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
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
      key: 'review',
      label: 'Rating',
      render: (val) =>
        val && (val.overallRating != null || val.foodRating != null || val.riderRating != null) ? (
          <span
            title={val.comment || 'Customer rating'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: '#FEF3C7',
              color: '#92400E',
              padding: '3px 8px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            <Star size={12} fill="#F59E0B" color="#D97706" />
            {val.overallRating ?? val.foodRating ?? val.riderRating}
          </span>
        ) : (
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>—</span>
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
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.push(`/orders/${row.id}`)}
          >
            View
          </Button>
          {row.status !== 'CANCELLED' && row.status !== 'DELIVERED' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCancelModalOrder(row)}
              style={{
                color: 'var(--danger, #DC2626)',
                borderColor: '#FECACA',
                backgroundColor: 'var(--danger-bg, #FEF2F2)',
              }}
            >
              Cancel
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
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: 'var(--text-strong, #111827)', letterSpacing: '-0.01em' }}>
            Order management
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted, #6B7280)' }}>
            Monitor lifecycle transitions, handle escalations, and dispatch delivery partners
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="outline"
            leftIcon={<Download size={15} />}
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
          backgroundColor: 'var(--surface, #FFFFFF)',
          padding: '16px',
          borderRadius: 'var(--radius-lg, 12px)',
          border: '1px solid var(--border, #E5E7EB)',
          boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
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
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm, 6px)',
                border: '1px solid',
                borderColor: statusFilter === chip.id && !isDelayedOnly ? 'var(--pink-500, #FF2B85)' : 'var(--border, #E5E7EB)',
                backgroundColor: statusFilter === chip.id && !isDelayedOnly ? 'var(--pink-50, #FFF1F7)' : 'transparent',
                color: statusFilter === chip.id && !isDelayedOnly ? 'var(--pink-700, #BA0F5E)' : 'var(--text-body, #374151)',
                fontWeight: statusFilter === chip.id && !isDelayedOnly ? 600 : 500,
                fontSize: '12.5px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.12s ease',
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
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm, 6px)',
              border: '1px solid',
              borderColor: isDelayedOnly ? 'var(--danger, #DC2626)' : '#FECACA',
              backgroundColor: isDelayedOnly ? 'var(--danger-bg, #FEF2F2)' : 'transparent',
              color: 'var(--danger, #DC2626)',
              fontWeight: 600,
              fontSize: '12.5px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              transition: 'all 0.12s ease',
            }}
          >
            <AlertTriangle size={13} /> Delayed SLA Orders
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ width: '100%', maxWidth: '360px' }}>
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

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '4px', backgroundColor: '#F3F4F6', padding: '3px', borderRadius: '6px' }}>
              {DATE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setDatePeriod(preset.id);
                    setDateFrom('');
                    setDateTo('');
                    setPage(1);
                  }}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: datePeriod === preset.id ? '#FFFFFF' : 'transparent',
                    color: datePeriod === preset.id ? '#111827' : '#6B7280',
                    fontWeight: datePeriod === preset.id ? 600 : 500,
                    fontSize: '12px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: datePeriod === preset.id ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <Calendar size={14} color="#6B7280" />
              <input
                type="date"
                aria-label="Filter from date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setDatePeriod(e.target.value || dateTo ? 'CUSTOM' : 'ALL');
                  setPage(1);
                }}
                style={{
                  padding: '5px 8px',
                  borderRadius: '6px',
                  border: '1px solid var(--border, #E5E7EB)',
                  fontSize: '12.5px',
                  color: '#111827',
                  backgroundColor: '#FFFFFF',
                }}
              />
              <span style={{ fontSize: '12px', color: '#6B7280' }}>to</span>
              <input
                type="date"
                aria-label="Filter to date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setDatePeriod(dateFrom || e.target.value ? 'CUSTOM' : 'ALL');
                  setPage(1);
                }}
                style={{
                  padding: '5px 8px',
                  borderRadius: '6px',
                  border: '1px solid var(--border, #E5E7EB)',
                  fontSize: '12.5px',
                  color: '#111827',
                  backgroundColor: '#FFFFFF',
                }}
              />
              {(dateFrom || dateTo || datePeriod !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setDatePeriod('ALL');
                    setDateFrom('');
                    setDateTo('');
                    setPage(1);
                  }}
                  title="Clear date filter"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    border: '1px solid var(--border, #E5E7EB)',
                    backgroundColor: '#F9FAFB',
                    color: '#374151',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <X size={13} /> Clear
                </button>
              )}
            </div>
          </div>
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

