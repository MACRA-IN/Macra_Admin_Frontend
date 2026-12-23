import React, { useState } from 'react';
import styles from './dashboard.module.css';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../src/auth/AuthContext';
import { dashboardService, ordersService } from '../../src/services';
import { formatCurrency, formatNumber } from '../../src/utils/format';
import { KpiCard } from '../../src/components/common/KpiCard';
import { AnimatedNumber } from '../../src/components/common/AnimatedNumber';
import { StatusBadge } from '../../src/components/common/StatusBadge';
import {
  ChartCard,
  BklitAreaChart,
  BklitBarChart,
  BklitDonutChart,
} from '../../src/components/charts';
import { PageHeader } from '../../src/components/common/PageHeader';
import { ORDER_STATUS_VARIANTS, ORDER_STATUS_LABELS } from '../../src/config/orderStatus';
import { useRouter } from 'expo-router';
import {
  IndianRupee,
  ShoppingBag,
  Store,
  Bike,
  Clock,
  Headphones,
  MapPin,
  TrendingUp,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
  Flame,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

const PERIOD_META = {
  Overall: { short: 'Overall', phrase: 'overall', bucketHint: 'Daily gross order value (GOV) across all recorded days' },
  Today: { short: 'Today', phrase: 'today', bucketHint: 'Hourly gross order value (GOV) today (IST)' },
  Yesterday: { short: 'Yesterday', phrase: 'yesterday', bucketHint: 'Hourly gross order value (GOV) yesterday (IST)' },
  'Last 7 Days': { short: '7d', phrase: 'in the last 7 days', bucketHint: 'Daily gross order value (GOV) over the last 7 days' },
  'Last 30 Days': { short: '30d', phrase: 'in the last 30 days', bucketHint: 'Daily gross order value (GOV) over the last 30 days' },
};

function formatCompactRupees(paiseVal) {
  const rs = (Number(paiseVal) || 0) / 100;
  if (rs >= 100000) return `₹${(rs / 100000).toFixed(1)}L`;
  if (rs >= 1000) return `₹${(rs / 1000).toFixed(rs >= 10000 ? 0 : 1)}k`;
  return `₹${Math.round(rs)}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, activeCityId } = useAuth();
  const [period, setPeriod] = useState('Today');
  const periodMeta = PERIOD_META[period] || PERIOD_META.Today;

  const { data: metricsData, isLoading: isMetricsLoading } = useQuery({
    queryKey: ['dashboardMetrics', activeCityId, period],
    queryFn: () => dashboardService.getMetrics(activeCityId, period),
  });

  const { data: recentOrdersData, isLoading: isOrdersLoading } = useQuery({
    queryKey: ['recentOrders', activeCityId, period],
    queryFn: () => ordersService.getOrders({ cityId: activeCityId, period, limit: 6 }),
  });

  const metrics = metricsData?.data;
  const recentOrders = recentOrdersData?.data || [];

  const funnel = metrics?.statusFunnel || [];
  const countStage = (label) => funnel.find((s) => s.status === label)?.count ?? 0;
  // Prefer the server's status counts; fall back to the funnel for older API versions.
  const completedCount = metrics?.completedOrdersCount ?? countStage('Delivered');
  const pendingCount =
    metrics?.activeOrdersCount ?? countStage('Placed') + countStage('Preparing') + countStage('Out for Delivery');
  const cancelledCount =
    metrics?.cancelledOrdersCount != null
      ? metrics.cancelledOrdersCount + (metrics.deliveryFailedCount ?? 0)
      : countStage('Cancelled');
  const totalOrdersCount = metrics?.totalOrdersCount ?? 0;
  const delayedCount = metrics?.delayedOrdersCount ?? 0;

  const statusColors = ['#FF2B85', '#F59E0B', '#3B82F6', '#10B981', '#EF4444'];
  const statusMixData = funnel
    .filter((s) => s.count > 0)
    .map((s, idx) => ({
      name: s.status,
      value: s.count,
      color: statusColors[idx % statusColors.length],
    }));

  return (
    <div className={styles.dashboardContainer}>
      {/* Page Header */}
      <PageHeader
        title="Operational overview"
        subtitle="Real-time orders, cloud-kitchen status and delivery telemetry across active hubs"
        actions={
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', backgroundColor: '#F3F4F6', padding: '3px', borderRadius: '6px' }}>
            {['Overall', 'Today', 'Yesterday', 'Last 7 Days', 'Last 30 Days'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: period === p ? '#FFFFFF' : 'transparent',
                  color: period === p ? '#111827' : '#6B7280',
                  fontWeight: period === p ? 600 : 500,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  boxShadow: period === p ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.12s ease',
                }}
              >
                {p}
              </button>
            ))}
          </div>
        }
      />

      {/* Operational Alert Ticker if any order delayed */}
      {delayedCount > 0 && (
        <div
          style={{
            backgroundColor: '#FFFBEB',
            border: '1px solid #FDE68A',
            borderRadius: '8px',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '13px',
            color: '#92400E',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} color="#D97706" />
            <span>
              {delayedCount} active order{delayedCount === 1 ? '' : 's'} exceeded the preparation SLA
            </span>
          </div>
          <button
            type="button"
            onClick={() => router.push('/orders?status=PREPARING')}
            style={{
              color: '#92400E',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
              background: 'none',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>Inspect order</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* Executive KPI Cards Grid */}
      <div className={styles.kpiGrid}>
        <KpiCard
          title={`Revenue (${periodMeta.short})`}
          value={<AnimatedNumber value={metrics?.totalRevenuePaise ?? 0} formatter={formatCurrency} />}
          icon={<IndianRupee size={20} />}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Average Order Value"
          value={<AnimatedNumber value={metrics?.averageOrderValuePaise ?? 0} formatter={formatCurrency} />}
          icon={<TrendingUp size={20} />}
          periodLabel={periodMeta.phrase}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title={`Orders (${periodMeta.short})`}
          value={<AnimatedNumber value={totalOrdersCount} formatter={formatNumber} />}
          icon={<ShoppingBag size={20} />}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Completed Orders"
          value={<AnimatedNumber value={completedCount} formatter={formatNumber} />}
          icon={<CheckCircle2 size={20} />}
          periodLabel={`delivered ${periodMeta.phrase}`}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="In Progress"
          value={<AnimatedNumber value={pendingCount} formatter={formatNumber} />}
          icon={<Activity size={20} />}
          periodLabel={`active ${periodMeta.phrase}`}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Cancelled / Failed"
          value={<AnimatedNumber value={cancelledCount} formatter={formatNumber} />}
          icon={<XCircle size={20} />}
          periodLabel={totalOrdersCount > 0 ? `${((cancelledCount / totalOrdersCount) * 100).toFixed(1)}% rate` : '0% rate'}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Active Cloud Kitchens"
          value={
            <>
              <AnimatedNumber value={metrics?.activeKitchensCount ?? 0} formatter={formatNumber} />
              {` / ${metrics?.totalKitchensCount ?? 0}`}
            </>
          }
          icon={<Store size={20} />}
          periodLabel="live hub status"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Online Raiders"
          value={
            <>
              <AnimatedNumber value={metrics?.onlineRaidersCount ?? 0} formatter={formatNumber} />
              {` / ${metrics?.totalRaidersCount ?? 0}`}
            </>
          }
          icon={<Bike size={20} />}
          periodLabel="live fleet status"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="On-Time Delivery Rate"
          value={
            metrics?.onTimeDeliveryRate == null
              ? '—'
              : <AnimatedNumber value={metrics.onTimeDeliveryRate} formatter={(n) => `${Math.round(n)}%`} />
          }
          icon={<Clock size={20} />}
          periodLabel={`within 35 mins (${periodMeta.short})`}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Open Support Tickets"
          value={<AnimatedNumber value={metrics?.openTicketsCount ?? 0} formatter={formatNumber} />}
          icon={<Headphones size={20} />}
          periodLabel={periodMeta.phrase}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="COD Awaiting Collection"
          value={formatCurrency(metrics?.codPendingCollection?.amountPaise ?? 0)}
          icon={<IndianRupee size={20} />}
          periodLabel={`${metrics?.codPendingCollection?.count ?? 0} orders (${periodMeta.short})`}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title={`Active Customers (${periodMeta.short})`}
          value={formatNumber(metrics?.activeCustomersCount ?? 0)}
          icon={<Activity size={20} />}
          periodLabel={metrics?.deliveryFailedCount ? `${metrics.deliveryFailedCount} failed deliveries` : 'ordering customers'}
          isLoading={isMetricsLoading}
        />
      </div>

      {/* Visualizations: Revenue Trend & Order Funnel */}
      <div className={styles.chartsGrid}>
        <ChartCard
          title="Revenue trend"
          subtitle={periodMeta.bucketHint}
        >
          <BklitAreaChart
            data={metrics?.revenueTrend || []}
            xDataKey="name"
            series={[{ key: 'revenue', name: 'Gross Revenue', color: 'var(--chart-1, #FF2B85)' }]}
            valueFormatter={(val) => `₹${(val / 100).toLocaleString('en-IN')}`}
            yTickFormatter={formatCompactRupees}
            height={260}
          />
        </ChartCard>

        <ChartCard
          title="Order pipeline funnel"
          subtitle={`Orders distributed by fulfillment stage (${periodMeta.phrase})`}
        >
          <BklitBarChart
            data={funnel.map((f) => ({ name: f.status, count: f.count }))}
            layout="vertical"
            yDataKey="name"
            series={[{ key: 'count', name: 'Orders', color: 'var(--chart-1, #FF2B85)' }]}
            valueFormatter={(val) => `${val} orders`}
            height={260}
            barRadius={[0, 4, 4, 0]}
          />
        </ChartCard>
      </div>

      {/* Secondary Bklit Charts Row: Status Mix & Recipe Sales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: '20px' }}>
        <ChartCard
          title="Order status mix"
          subtitle={`Order count distribution by stage (${periodMeta.phrase})`}
        >
          {statusMixData.length > 0 ? (
            <BklitDonutChart
              data={statusMixData}
              nameKey="name"
              valueKey="value"
              centerLabel="Orders"
              centerValue={formatNumber(totalOrdersCount)}
              valueFormatter={(val) => `${val} orders`}
              height={220}
              innerRadius={48}
              outerRadius={72}
            />
          ) : (
            <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted, #6B7280)', fontSize: '13px' }}>
              No orders recorded {periodMeta.phrase}.
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Top recipe sales volume"
          subtitle={`Portion volume sold ${periodMeta.phrase} across macro meals`}
        >
          <BklitBarChart
            data={(metrics?.trendingDishes || []).map((d) => ({
              name: d.name.length > 18 ? `${d.name.substring(0, 16)}...` : d.name,
              units: d.unitsSold,
            }))}
            xDataKey="name"
            series={[{ key: 'units', name: 'Portions Sold', color: 'var(--chart-3, #10B981)' }]}
            valueFormatter={(val) => `${val} portions`}
            height={220}
            barRadius={[4, 4, 0, 0]}
          />
        </ChartCard>
      </div>

      {/* Bottom Grid: Recent Orders & Top Selling Menus */}
      <div className={styles.bottomGrid}>
        {/* Recent Live Orders Table */}
        <section className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2 className={styles.chartTitle}>Recent operational orders</h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)' }}>
                Live orders streaming from active kitchen hubs
              </span>
            </div>
            <button
              type="button"
              onClick={() => router.push('/orders')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--pink-700, #BA0F5E)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span>View all orders</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border, #E5E7EB)', textAlign: 'left', color: 'var(--text-muted, #6B7280)' }}>
                  <th style={{ padding: '8px 12px', fontWeight: 500 }}>Order ID</th>
                  <th style={{ padding: '8px 12px', fontWeight: 500 }}>Customer</th>
                  <th style={{ padding: '8px 12px', fontWeight: 500 }}>Kitchen hub</th>
                  <th style={{ padding: '8px 12px', fontWeight: 500 }}>Amount</th>
                  <th style={{ padding: '8px 12px', fontWeight: 500 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    style={{ borderBottom: '1px solid var(--border, #E5E7EB)', cursor: 'pointer' }}
                    onClick={() => router.push(`/orders/${order.id}`)}
                  >
                    <td style={{ padding: '12px', fontWeight: 600, color: 'var(--pink-700, #BA0F5E)', fontVariantNumeric: 'tabular-nums' }}>
                      {order.id}
                    </td>
                    <td style={{ padding: '12px', color: 'var(--text-strong, #111827)' }}>{order.customerName}</td>
                    <td style={{ padding: '12px', color: 'var(--text-muted, #6B7280)' }}>{order.kitchenName}</td>
                    <td style={{ padding: '12px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(order.total)}</td>
                    <td style={{ padding: '12px' }}>
                      <StatusBadge variant={ORDER_STATUS_VARIANTS[order.status]}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Top Performing Kitchens & Dishes */}
        <section className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2 className={styles.chartTitle}>Trending Dishes ({periodMeta.short})</h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>
                Ranked by volume sold {periodMeta.phrase}
              </span>
            </div>
            <Flame size={18} color="#FF2B85" />
          </div>

          <div className={styles.trendingList}>
            {metrics?.trendingDishes?.map((dish, i) => (
              <div key={dish.id} className={styles.trendingItem}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--pink-700, #BA0F5E)', width: '18px' }}>
                    #{i + 1}
                  </span>
                  {dish.images?.[0] ? (
                    <img
                      src={dish.images[0]}
                      alt={dish.name}
                      style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'var(--surface-alt, #F3F4F6)' }} />
                  )}
                  <div>
                    <div className={styles.dishName}>{dish.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted, #6E636A)' }}>{dish.categoryName}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className={styles.dishVolume}>{dish.unitsSold} sold</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>
                    {formatCurrency(dish.basePrice)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
