import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kitchensService, ordersService } from '../../../src/services';
import { formatCurrency } from '../../../src/utils/format';
import { formatDate } from '../../../src/utils/dates';
import { StatusBadge } from '../../../src/components/common/StatusBadge';
import { Button } from '../../../src/components/common/Button';
import { ConfirmDialog } from '../../../src/components/common/ConfirmDialog';
import { Modal } from '../../../src/components/common/Modal';
import { EmptyState } from '../../../src/components/common/EmptyState';
import { ErrorState } from '../../../src/components/common/ErrorState';
import { DataTable } from '../../../src/components/tables/DataTable';
import { Input } from '../../../src/components/forms/Input';
import { useToast } from '../../../src/components/common/Toast';
import { useAuth } from '../../../src/auth/AuthContext';
import {
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_VARIANTS,
} from '../../../src/config/orderStatus';
import {
  ChartCard,
  BklitAreaChart,
  BklitBarChart,
  BklitDonutChart,
  BklitStatCard,
  BklitTrendBadge,
} from '../../../src/components/charts';
import {
  ArrowLeft,
  Store,
  Clock,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Package,
  Truck,
  Users,
  Activity,
  ShoppingBag,
  TrendingUp,
  Zap,
  Flame,
  Search,
  Star,
} from 'lucide-react';

const TABS = [
  'Overview',
  'Orders',
  'Menu Availability',
  'Inventory',
  'Procurement',
  'Suppliers',
  'Production',
  'Wastage',
  'Staff',
  'Attendance',
  'Performance',
];

export default function KitchenDetailPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('Overview');
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('BUSY');
  const [isHoursModalOpen, setIsHoursModalOpen] = useState(false);
  const [startTimeInput, setStartTimeInput] = useState('08:00');
  const [endTimeInput, setEndTimeInput] = useState('23:00');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [orderSearch, setOrderSearch] = useState('');
  const [ordersPage, setOrdersPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['kitchenDetail', id],
    queryFn: () => kitchensService.getKitchenById(id),
    enabled: !!id,
  });

  const {
    data: ordersData,
    isLoading: isOrdersLoading,
    isError: isOrdersError,
    error: ordersError,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: ['kitchenOrders', id, orderStatusFilter, orderSearch, ordersPage],
    queryFn: () =>
      ordersService.getOrders({
        kitchenId: id,
        status: orderStatusFilter,
        search: orderSearch || undefined,
        page: ordersPage,
        limit: 15,
      }),
    enabled: !!id && activeTab === 'Orders',
  });

  const updateStatusMutation = useMutation({
    mutationFn: (reason) =>
      kitchensService.updateKitchenStatus(id, targetStatus, reason, `${user?.firstName} ${user?.lastName}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['kitchenDetail', id]);
      queryClient.invalidateQueries(['kitchensList']);
      addToast({
        type: 'success',
        title: 'Status Updated',
        message: `${res.data.name} status is now ${res.data.status}.`,
      });
      setIsStatusModalOpen(false);
    },
    onError: (err) => addToast({ type: 'danger', title: 'Update Failed', message: err.message }),
  });

  const updateHoursMutation = useMutation({
    mutationFn: ({ operatingStartMinute, operatingEndMinute, reason }) =>
      kitchensService.updateKitchenHours(id, { operatingStartMinute, operatingEndMinute, reason }),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['kitchenDetail', id]);
      queryClient.invalidateQueries(['kitchensList']);
      const hrs = res?.data?.operatingHours;
      addToast({
        type: 'success',
        title: 'Operating Hours Updated',
        message: hrs?.is24x7
          ? `${res.data.name} is now open 24/7.`
          : `${res.data.name} hours updated to ${hrs?.startLabel || startTimeInput} – ${hrs?.endLabel || endTimeInput} IST.`,
      });
      setIsHoursModalOpen(false);
    },
    onError: (err) => addToast({ type: 'danger', title: 'Update Failed', message: err.message }),
  });

  const minuteToHHMM = (min) => {
    const m = Math.max(0, Math.min(1439, Number(min) || 0));
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const hhmmToMinute = (val) => {
    const [h, m] = String(val || '00:00').split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
    return Math.max(0, Math.min(1439, h * 60 + m));
  };

  const openHoursModal = () => {
    setStartTimeInput(minuteToHHMM(kitchen?.operatingHours?.startMinute ?? 480));
    setEndTimeInput(minuteToHHMM(kitchen?.operatingHours?.endMinute ?? 1380));
    setIsHoursModalOpen(true);
  };

  const kitchen = data?.data;
  const kitchenOrders = ordersData?.data || [];
  const kitchenOrdersMeta = ordersData?.meta || { total: 0, totalPages: 1 };

  if (isLoading || !kitchen) {
    return <div style={{ padding: '32px', textAlign: 'center' }}>Loading kitchen profile...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft size={16} />
          </Button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
                {kitchen.name}
              </h1>
              <StatusBadge variant={kitchen.status === 'OPEN' ? 'success' : kitchen.status === 'BUSY' ? 'warning' : 'danger'}>
                {kitchen.status}
              </StatusBadge>
              {kitchen.status === 'OPEN' && kitchen.operatingHours && !kitchen.operatingHours.isWithinOperatingHours && (
                <StatusBadge variant="warning">CLOSED OUTSIDE HOURS</StatusBadge>
              )}
            </div>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {kitchen.cityName ? `${kitchen.cityName} • ` : ''}
              {kitchen.address}
              {kitchen.operatingHours ? (
                <>
                  {' '}• Hours:{' '}
                  {kitchen.operatingHours.is24x7
                    ? '24/7 Open'
                    : `${kitchen.operatingHours.startLabel} – ${kitchen.operatingHours.endLabel} IST`}
                </>
              ) : null}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Button variant="outline" leftIcon={<Clock size={15} />} onClick={openHoursModal}>
            Operating Hours
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setTargetStatus(kitchen.status === 'OPEN' ? 'BUSY' : 'OPEN');
              setIsStatusModalOpen(true);
            }}
          >
            Switch to {kitchen.status === 'OPEN' ? 'BUSY' : 'OPEN'}
          </Button>
        </div>
      </div>

      {kitchen.status === 'OPEN' && kitchen.operatingHours && !kitchen.operatingHours.isWithinOperatingHours && (
        <div
          role="note"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: '10px',
            border: '1px solid #FCD34D',
            backgroundColor: '#FFFBEB',
            color: '#92400E',
            fontSize: '13.5px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} />
            <span>
              This hub is marked <strong>OPEN</strong>, but current IST time is outside its scheduled window (
              <strong>{kitchen.operatingHours.startLabel} – {kitchen.operatingHours.endLabel} IST</strong>). Customers currently see{' '}
              <em>&ldquo;The kitchen is closed. It opens at {kitchen.operatingHours.startLabel}.&rdquo;</em>
            </span>
          </div>
          <Button size="sm" variant="primary" onClick={openHoursModal}>
            Update Hours
          </Button>
        </div>
      )}

      {/* 11-Tab Navigation Bar */}
      <div role="tablist" className="macra-tab-scroller" style={{ borderBottom: '1px solid var(--border)', overflowX: 'auto', display: 'flex', gap: '4px' }}>
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: activeTab === tab ? '2px solid var(--pink-500)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === tab ? 'var(--pink-700)' : 'var(--text-muted)',
              fontWeight: activeTab === tab ? 600 : 500,
              fontSize: '13px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div style={{ backgroundColor: 'transparent', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Tab 1: Overview with Bklit UI Charts */}
        {activeTab === 'Overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Top Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <BklitStatCard
                title="Active Prep Orders"
                value={String(kitchen.activeOrdersCount ?? 0)}
                periodLabel="In kitchen queue"
                color="var(--chart-1, #FF2B85)"
                icon={<ShoppingBag size={18} />}
              />
              <BklitStatCard
                title="Low Stock Alerts"
                value={String(kitchen.lowStockAlertsCount ?? 0)}
                periodLabel="Items at/below reorder level"
                color="var(--chart-3, #10B981)"
                icon={<AlertTriangle size={18} />}
              />
              <BklitStatCard
                title="7-Day Hub Revenue"
                value={formatCurrency((kitchen.analytics?.weeklyRevenue || []).reduce((sum, d) => sum + (d.revenue || 0), 0))}
                periodLabel={`${(kitchen.analytics?.weeklyRevenue || []).reduce((sum, d) => sum + (d.orders || 0), 0)} orders (7d)`}
                color="var(--chart-2, #3B82F6)"
                icon={<TrendingUp size={18} />}
              />
              <BklitStatCard
                title="Assigned Staff"
                value={String((kitchen.staff || []).length)}
                periodLabel={`${(kitchen.staff || []).filter((s) => s.status === 'ON_DUTY').length} active`}
                color="var(--chart-4, #F59E0B)"
                icon={<Users size={18} />}
              />
            </div>

            {/* Primary Charts Row 1: Hourly Volume & Prep SLA */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(460px, 100%), 1fr))', gap: '20px' }}>
              <ChartCard
                title="Hourly prep volume vs capacity"
                subtitle="Live order prep throughput compared against maximum hourly kitchen station capacity"
              >
                <BklitAreaChart
                  data={kitchen.analytics?.hourlyVolume || []}
                  xDataKey="hour"
                  series={[
                    { key: 'orders', name: 'Orders Prepared', color: 'var(--chart-1, #FF2B85)' },
                    { key: 'capacity', name: 'Max Station Capacity', color: 'var(--chart-2, #3B82F6)' },
                  ]}
                  valueFormatter={(val, name) => `${val} orders (${name})`}
                  height={250}
                />
              </ChartCard>

              <ChartCard
                title="Average prep time by shift"
                subtitle="Kitchen prep duration across operational rush hours against the 18-minute SLA"
              >
                <BklitBarChart
                  data={kitchen.analytics?.prepTimeTrend || []}
                  xDataKey="slot"
                  series={[
                    { key: 'avgPrepMin', name: 'Average Prep Time', color: 'var(--chart-3, #10B981)' },
                    { key: 'slaLimit', name: 'Maximum SLA Limit', color: '#E5E7EB' },
                  ]}
                  valueFormatter={(val) => `${val} mins`}
                  height={250}
                  barRadius={[4, 4, 0, 0]}
                />
              </ChartCard>
            </div>

            {/* Primary Charts Row 2: Category Mix & 7-Day Revenue Velocity */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(460px, 100%), 1fr))', gap: '20px' }}>
              <ChartCard
                title="Recipe category distribution"
                subtitle="Breakdown of macro meal categories prepared at this facility"
              >
                <BklitDonutChart
                  data={kitchen.analytics?.categoryDistribution || []}
                  nameKey="name"
                  valueKey="value"
                  centerLabel="Categories"
                  centerValue={kitchen.analytics?.categoryDistribution?.length || 0}
                  valueFormatter={(val) => `${val}%`}
                  height={220}
                  innerRadius={50}
                  outerRadius={75}
                />
              </ChartCard>

              <ChartCard
                title="7-Day facility revenue velocity"
                subtitle="Daily gross order value (GOV) fulfilled by this kitchen hub"
              >
                <BklitAreaChart
                  data={kitchen.analytics?.weeklyRevenue || []}
                  xDataKey="name"
                  series={[
                    { key: 'revenue', name: 'Gross Revenue (₹)', color: 'var(--chart-2, #3B82F6)' },
                  ]}
                  valueFormatter={(val) => `₹${(val / 100).toLocaleString('en-IN')}`}
                  yTickFormatter={(val) => `₹${val / 100000}L`}
                  height={250}
                />
              </ChartCard>
            </div>

            {/* Station Load & Queue Bottlenecks */}
            <div
              style={{
                backgroundColor: 'var(--surface, #FFFFFF)',
                border: '1px solid var(--border, #E5E7EB)',
                borderRadius: 'var(--radius-md, 12px)',
                padding: '20px',
                boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
              }}
            >
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-strong, #111827)' }}>
                  Production station load & live batch queues
                </h3>
                <span style={{ fontSize: '12.5px', color: 'var(--text-muted, #6B7280)' }}>
                  Active workstation capacity utilization across assembly stations
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {(kitchen.analytics?.stationLoad || []).map((station, sIdx) => {
                  const isHigh = station.loadPercent > 80;
                  const barColor = isHigh ? 'var(--chart-1, #FF2B85)' : station.loadPercent > 60 ? 'var(--chart-4, #F59E0B)' : 'var(--chart-3, #10B981)';

                  return (
                    <div
                      key={`station-${sIdx}`}
                      style={{
                        padding: '14px',
                        backgroundColor: 'var(--surface-alt, #F9FAFB)',
                        border: '1px solid var(--border, #E5E7EB)',
                        borderRadius: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-strong, #111827)' }}>
                          {station.station}
                        </span>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: isHigh ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                            color: isHigh ? '#DC2626' : '#059669',
                          }}
                        >
                          {station.queueCount} in queue
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted, #6B7280)', marginBottom: '6px' }}>
                        <span>Utilization</span>
                        <span style={{ fontWeight: 600, color: 'var(--text-strong, #111827)', fontVariantNumeric: 'tabular-nums' }}>
                          {station.loadPercent}%
                        </span>
                      </div>

                      <div style={{ height: '6px', width: '100%', backgroundColor: '#E5E7EB', borderRadius: '3px', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${station.loadPercent}%`,
                            backgroundColor: barColor,
                            borderRadius: '3px',
                            transition: 'width 0.3s ease',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Orders */}
        {activeTab === 'Orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                backgroundColor: 'var(--surface, #FFFFFF)',
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid var(--border, #E5E7EB)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Hub Orders</h2>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                    All customer orders routed to {kitchen.name} ({kitchenOrdersMeta.total} total)
                  </p>
                </div>
                <div style={{ width: '100%', maxWidth: '340px' }}>
                  <Input
                    placeholder="Search Order ID, Customer or Phone..."
                    leftIcon={<Search size={15} />}
                    value={orderSearch}
                    onChange={(e) => {
                      setOrderSearch(e.target.value);
                      setOrdersPage(1);
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
                {[
                  { id: 'ALL', label: 'All Orders' },
                  { id: ORDER_STATUS.PLACED, label: 'Placed' },
                  { id: ORDER_STATUS.ACCEPTED, label: 'Accepted' },
                  { id: ORDER_STATUS.PREPARING, label: 'Preparing' },
                  { id: ORDER_STATUS.READY_FOR_PICKUP, label: 'Ready' },
                  { id: ORDER_STATUS.OUT_FOR_DELIVERY, label: 'Out for Delivery' },
                  { id: ORDER_STATUS.DELIVERED, label: 'Delivered' },
                  { id: ORDER_STATUS.CANCELLED, label: 'Cancelled' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter(chip.id);
                      setOrdersPage(1);
                    }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid',
                      borderColor: orderStatusFilter === chip.id ? 'var(--pink-500, #FF2B85)' : 'var(--border, #E5E7EB)',
                      backgroundColor: orderStatusFilter === chip.id ? 'var(--pink-50, #FFF1F7)' : 'transparent',
                      color: orderStatusFilter === chip.id ? 'var(--pink-700, #BA0F5E)' : 'var(--text-body, #374151)',
                      fontWeight: orderStatusFilter === chip.id ? 600 : 500,
                      fontSize: '12.5px',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {isOrdersError ? (
              <ErrorState
                title="Could not load hub orders"
                message={ordersError?.message}
                onRetry={refetchOrders}
              />
            ) : (
              <DataTable
                data={kitchenOrders}
                isLoading={isOrdersLoading}
                currentPage={ordersPage}
                totalPages={kitchenOrdersMeta.totalPages}
                totalItems={kitchenOrdersMeta.total}
                pageSize={15}
                onPageChange={setOrdersPage}
                onRowClick={(row) => router.push(`/orders/${row.id}`)}
                emptyTitle="No orders for this kitchen yet"
                emptyDescription="Orders routed to this hub matching the selected filter will appear here."
                columns={[
                  {
                    key: 'id',
                    label: 'Order ID',
                    render: (val, row) => (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--pink-700)' }}>{val}</span>
                        {row.isDelayed && (
                          <span
                            style={{
                              backgroundColor: 'var(--danger-bg, #FEF2F2)',
                              color: 'var(--danger, #DC2626)',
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
                  {
                    key: 'customerName',
                    label: 'Customer',
                    render: (val, row) => (
                      <div>
                        <div style={{ fontWeight: 600 }}>{val || 'Guest Customer'}</div>
                        {row.customerPhone && (
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{row.customerPhone}</div>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: 'items',
                    label: 'Items',
                    render: (items) => {
                      const list = Array.isArray(items) ? items : [];
                      if (!list.length) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
                      const first = `${list[0].quantity}x ${list[0].dishName || 'Dish'}`;
                      return (
                        <span style={{ fontSize: '13px' }}>
                          {list.length > 1 ? `${first} +${list.length - 1} more` : first}
                        </span>
                      );
                    },
                  },
                  {
                    key: 'total',
                    label: 'Total',
                    render: (val, row) => (
                      <div>
                        <div style={{ fontWeight: 600 }}>{formatCurrency(val)}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{row.paymentMethod || 'COD'}</div>
                      </div>
                    ),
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
                    render: (val) => <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{formatDate(val, 'short')}</span>,
                  },
                  {
                    key: 'actions',
                    label: 'Actions',
                    render: (_, row) => (
                      <div onClick={(e) => e.stopPropagation()}>
                        <Button size="sm" variant="outline" onClick={() => router.push(`/orders/${row.id}`)}>
                          View
                        </Button>
                      </div>
                    ),
                  },
                ]}
              />
            )}
          </div>
        )}

        {/* Tab 3: Menu Availability */}
        {activeTab === 'Menu Availability' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Hub Menu Availability</h2>
            {!kitchen.menuAvailability?.length ? (
              <EmptyState
                title="No hub menu overrides found"
                description="Products assigned to this kitchen appear here with live availability and portion stock."
              />
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                    <th style={{ padding: '10px 14px' }}>DISH</th>
                    <th style={{ padding: '10px 14px' }}>CATEGORY</th>
                    <th style={{ padding: '10px 14px' }}>PRICE</th>
                    <th style={{ padding: '10px 14px' }}>AVAILABLE QTY</th>
                    <th style={{ padding: '10px 14px' }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {kitchen.menuAvailability.map((dish) => (
                    <tr key={dish.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 600 }}>{dish.dishName}</td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{dish.category || '—'}</td>
                      <td style={{ padding: '12px 14px', fontWeight: 600 }}>{formatCurrency(dish.pricePaise)}</td>
                      <td style={{ padding: '12px 14px' }}>
                        {dish.availableQuantity}{dish.salesLimit != null ? ` / ${dish.salesLimit}` : ''}
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <StatusBadge variant={dish.status === 'AVAILABLE' && Number(dish.availableQuantity) > 0 ? 'success' : 'danger'}>
                          {dish.status === 'AVAILABLE' && Number(dish.availableQuantity) <= 0 ? 'OUT_OF_STOCK' : dish.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 4: Inventory */}
        {activeTab === 'Inventory' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Stock Levels & Thresholds</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                  <th style={{ padding: '10px 14px' }}>INGREDIENT</th>
                  <th style={{ padding: '10px 14px' }}>CURRENT STOCK</th>
                  <th style={{ padding: '10px 14px' }}>MIN THRESHOLD</th>
                  <th style={{ padding: '10px 14px' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {kitchen.inventory?.map((inv) => (
                  <tr key={inv.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{inv.ingredient}</td>
                    <td style={{ padding: '12px 14px' }}>{inv.currentKg} kg</td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{inv.thresholdKg} kg</td>
                    <td style={{ padding: '12px 14px' }}>
                      <StatusBadge variant={inv.status === 'NORMAL' ? 'success' : inv.status === 'LOW' ? 'warning' : 'danger'}>
                        {inv.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Procurement */}
        {activeTab === 'Procurement' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Purchase Orders (POs)</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                  <th style={{ padding: '10px 14px' }}>PO ID</th>
                  <th style={{ padding: '10px 14px' }}>SUPPLIER</th>
                  <th style={{ padding: '10px 14px' }}>ITEMS</th>
                  <th style={{ padding: '10px 14px' }}>TOTAL VALUE</th>
                  <th style={{ padding: '10px 14px' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {kitchen.procurement?.map((po) => (
                  <tr key={po.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--pink-700)' }}>{po.id}</td>
                    <td style={{ padding: '12px 14px' }}>{po.supplier}</td>
                    <td style={{ padding: '12px 14px' }}>{po.items}</td>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{formatCurrency(po.totalPaise)}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <StatusBadge variant={po.status === 'APPROVED' ? 'success' : 'warning'}>
                        {po.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 6: Suppliers */}
        {activeTab === 'Suppliers' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Hub Suppliers</h2>
            {!kitchen.suppliers?.length ? (
              <EmptyState
                title="No suppliers linked to this hub"
                description="Approved ingredient suppliers linked to this store appear here."
              />
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                    <th style={{ padding: '10px 14px' }}>SUPPLIER</th>
                    <th style={{ padding: '10px 14px' }}>INGREDIENT</th>
                    <th style={{ padding: '10px 14px' }}>UNIT PRICE</th>
                    <th style={{ padding: '10px 14px' }}>LEAD TIME</th>
                    <th style={{ padding: '10px 14px' }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {kitchen.suppliers.map((sup) => (
                    <tr key={sup.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 600 }}>{sup.supplierName || sup.supplierCode}</div>
                        {sup.contactName || sup.phone ? (
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            {[sup.contactName, sup.phone].filter(Boolean).join(' • ')}
                          </div>
                        ) : null}
                      </td>
                      <td style={{ padding: '12px 14px' }}>{sup.ingredient || '—'}</td>
                      <td style={{ padding: '12px 14px', fontWeight: 600 }}>
                        {formatCurrency(sup.purchasePricePaise)}{sup.unit ? ` / ${sup.unit}` : ''}
                      </td>
                      <td style={{ padding: '12px 14px' }}>{sup.leadTimeHours ?? 0} hrs</td>
                      <td style={{ padding: '12px 14px' }}>
                        <StatusBadge variant={sup.isActive ? 'success' : 'muted'}>
                          {sup.isPreferred ? 'PREFERRED' : sup.isActive ? 'ACTIVE' : 'INACTIVE'}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 7: Production */}
        {activeTab === 'Production' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Active Production Batches</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {kitchen.productionBatches?.map((batch) => (
                <div key={batch.id} style={{ padding: '14px', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{batch.recipe || batch.id}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>Batch #{batch.id}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontWeight: 600 }}>{batch.quantityRemaining ?? 0} / {batch.quantityPrepared ?? 0}</span>
                    <StatusBadge variant={batch.status === 'COMPLETED' ? 'success' : 'primary'}>
                      {batch.status}
                    </StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 8: Wastage */}
        {activeTab === 'Wastage' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Recorded Wastage Logs</h2>
            {!kitchen.wastage?.length ? (
              <EmptyState
                title="No wastage entries recorded"
                description="Wastage logs reported from the kitchen inventory module appear here."
              />
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', fontSize: '12px' }}>
                    <th style={{ padding: '10px 14px' }}>LOG ID</th>
                    <th style={{ padding: '10px 14px' }}>INGREDIENT</th>
                    <th style={{ padding: '10px 14px' }}>QUANTITY</th>
                    <th style={{ padding: '10px 14px' }}>REASON</th>
                    <th style={{ padding: '10px 14px' }}>REPORTED AT</th>
                  </tr>
                </thead>
                <tbody>
                  {kitchen.wastage.map((w) => (
                    <tr key={w.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--pink-700)' }}>{w.id}</td>
                      <td style={{ padding: '12px 14px', fontWeight: 600 }}>{w.ingredient || '—'}</td>
                      <td style={{ padding: '12px 14px' }}>{w.quantityKg} kg</td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{w.reason || '—'}</td>
                      <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{formatDate(w.reportedAt, 'short')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 9: Staff */}
        {activeTab === 'Staff' && (
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Kitchen Personnel Roster</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {kitchen.staff?.map((st) => (
                <div key={st.id} style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <div style={{ fontWeight: 600 }}>{st.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{st.role}</div>
                  <div style={{ marginTop: '10px' }}>
                    <StatusBadge variant={st.status === 'ON_DUTY' ? 'success' : 'muted'}>
                      {st.status}
                    </StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 10: Attendance */}
        {activeTab === 'Attendance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Staff Duty Status</h2>
            {!kitchen.staff?.length ? (
              <EmptyState title="No staff assigned" description="Assign kitchen staff members to view duty status." />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                {kitchen.staff.map((st) => (
                  <div key={st.id} style={{ padding: '14px', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: 'var(--surface)' }}>
                    <div style={{ fontWeight: 600 }}>{st.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{st.role}</div>
                    <div style={{ marginTop: '10px' }}>
                      <StatusBadge variant={st.status === 'ON_DUTY' ? 'success' : 'muted'}>{st.status}</StatusBadge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 11: Performance */}
        {activeTab === 'Performance' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <BklitStatCard
              title="7-Day Hub Revenue"
              value={formatCurrency((kitchen.analytics?.weeklyRevenue || []).reduce((sum, d) => sum + (d.revenue || 0), 0))}
              periodLabel="Captured & COD gross order value"
              color="var(--chart-1, #FF2B85)"
              icon={<TrendingUp size={18} />}
            />
            <BklitStatCard
              title="7-Day Total Orders"
              value={String((kitchen.analytics?.weeklyRevenue || []).reduce((sum, d) => sum + (d.orders || 0), 0))}
              periodLabel="Last 7 days excluding cancelled"
              color="var(--chart-2, #3B82F6)"
              icon={<ShoppingBag size={18} />}
            />
            <BklitStatCard
              title="Active Prep Orders"
              value={String(kitchen.activeOrdersCount ?? 0)}
              periodLabel="Currently active in pipeline"
              color="var(--chart-3, #10B981)"
              icon={<Activity size={18} />}
            />
            <BklitStatCard
              title="Low Stock Alerts"
              value={String(kitchen.lowStockAlertsCount ?? 0)}
              periodLabel="Items at/below threshold"
              color="var(--chart-4, #F59E0B)"
              icon={<AlertTriangle size={18} />}
            />
          </div>
        )}
      </div>

      {/* Operating Hours Modal */}
      <Modal
        isOpen={isHoursModalOpen}
        onClose={() => setIsHoursModalOpen(false)}
        title={`Operating Hours — ${kitchen.name}`}
        maxWidth="460px"
        footer={
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button variant="outline" onClick={() => setIsHoursModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={updateHoursMutation.isPending}
              onClick={() =>
                updateHoursMutation.mutate({
                  operatingStartMinute: hhmmToMinute(startTimeInput),
                  operatingEndMinute: hhmmToMinute(endTimeInput),
                  reason: `Operating hours updated to ${startTimeInput}–${endTimeInput} IST`,
                })
              }
            >
              Save Hours
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Controls when customers inside this hub&apos;s delivery zone can place orders (IST).
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setStartTimeInput('00:00');
                setEndTimeInput('23:59');
              }}
            >
              24/7 Open (00:00 – 23:59)
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setStartTimeInput('08:00');
                setEndTimeInput('23:00');
              }}
            >
              Standard (08:00 – 23:00)
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setStartTimeInput('08:00');
                setEndTimeInput('02:00');
              }}
            >
              Late Night (08:00 – 02:00)
            </Button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                Opens At (IST)
              </label>
              <input
                type="time"
                value={startTimeInput}
                onChange={(e) => setStartTimeInput(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                Closes At (IST)
              </label>
              <input
                type="time"
                value={endTimeInput}
                onChange={(e) => setEndTimeInput(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Operational Status Change Confirm Dialog */}
      <ConfirmDialog
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title={`Change Kitchen Operational Status to ${targetStatus}?`}
        description="Setting status to BUSY throttles customer ordering queue, while OFFLINE halts automatic order routing to this kitchen."
        confirmLabel="Update Facility Status"
        confirmVariant="primary"
        requireReason={true}
        reasonPlaceholder="Mandatory reason for operational status intervention..."
        isLoading={updateStatusMutation.isPending}
        onConfirm={(reason) => updateStatusMutation.mutate(reason)}
      />
    </div>
  );
}

