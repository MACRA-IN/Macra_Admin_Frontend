import React, { useState } from 'react';
import styles from './dashboard.module.css';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../src/auth/AuthContext';
import { dashboardService, ordersService } from '../../src/services';
import { formatCurrency, formatNumber } from '../../src/utils/format';
import { KpiCard } from '../../src/components/common/KpiCard';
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

export default function DashboardPage() {
  const router = useRouter();
  const { user, activeCityId } = useAuth();
  const [period, setPeriod] = useState('Today');

  const { data: metricsData, isLoading: isMetricsLoading } = useQuery({
    queryKey: ['dashboardMetrics', activeCityId, period],
    queryFn: () => dashboardService.getMetrics(activeCityId),
  });

  const { data: recentOrdersData, isLoading: isOrdersLoading } = useQuery({
    queryKey: ['recentOrders', activeCityId],
    queryFn: () => ordersService.getOrders({ cityId: activeCityId, limit: 6 }),
  });

  const metrics = metricsData?.data;
  const recentOrders = recentOrdersData?.data || [];

  // City-wise sales pie chart data
  const citySalesData = [
    { name: 'Hyderabad', value: 68, color: '#FF2B85' },
    { name: 'Bengaluru', value: 32, color: '#FF9CC8' },
  ];

  return (
    <div className={styles.dashboardContainer}>
      {/* Page Header */}
      <PageHeader
        title="Operational overview"
        subtitle="Real-time orders, cloud-kitchen status and delivery telemetry across active hubs"
        actions={
          <div style={{ display: 'flex', gap: '4px', backgroundColor: '#F3F4F6', padding: '3px', borderRadius: '6px' }}>
            {['Today', 'Yesterday', 'Last 7 Days', 'Last 30 Days'].map((p) => (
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
      {metrics?.delayedDeliveriesCount > 0 && (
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
              1 order in Hitec City kitchen has exceeded the 35-minute preparation SLA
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

      {/* 10 Executive KPI Cards Grid */}
      <div className={styles.kpiGrid}>
        <KpiCard
          title="Gross Sales"
          value={formatCurrency(metrics?.grossSalesPaise || 29415500)}
          delta={14.8}
          icon={<IndianRupee size={20} />}
          isLoading={isMetricsLoading}
          sparklineData={[{ val: 20 }, { val: 40 }, { val: 35 }, { val: 65 }, { val: 85 }]}
        />
        <KpiCard
          title="Net Revenue"
          value={formatCurrency(metrics?.netRevenuePaise || 27944700)}
          delta={12.4}
          icon={<TrendingUp size={20} />}
          isLoading={isMetricsLoading}
          sparklineData={[{ val: 18 }, { val: 38 }, { val: 32 }, { val: 60 }, { val: 80 }]}
        />
        <KpiCard
          title="Today's Orders"
          value={formatNumber(metrics?.todayOrdersCount || 68)}
          delta={8.2}
          icon={<ShoppingBag size={20} />}
          isLoading={isMetricsLoading}
          sparklineData={[{ val: 10 }, { val: 18 }, { val: 15 }, { val: 24 }, { val: 32 }]}
        />
        <KpiCard
          title="Completed Orders"
          value={formatNumber(metrics?.completedOrdersCount || 54)}
          delta={9.5}
          icon={<CheckCircle2 size={20} />}
          periodLabel="delivered"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Pending in Kitchens"
          value={formatNumber(metrics?.pendingOrdersCount || 11)}
          delta={-2.1}
          icon={<Activity size={20} />}
          periodLabel="active batches"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Cancelled Orders"
          value={formatNumber(metrics?.cancelledOrdersCount || 3)}
          delta={-15.0}
          icon={<XCircle size={20} />}
          periodLabel="4.4% rate"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Active Cloud Kitchens"
          value={`${metrics?.activeKitchensCount || 5} / ${metrics?.totalKitchensCount || 6}`}
          delta={0}
          icon={<Store size={20} />}
          periodLabel="All operational"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Online Raiders"
          value={`${metrics?.onlineRaidersCount || 6} / ${metrics?.totalRaidersCount || 7}`}
          delta={5.4}
          icon={<Bike size={20} />}
          periodLabel="fleet ready"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="On-Time Delivery Rate"
          value={`${metrics?.onTimeDeliveryRate || 94.6}%`}
          delta={1.2}
          icon={<Clock size={20} />}
          periodLabel="within 35 mins"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Open Support Tickets"
          value={String(metrics?.openTicketsCount || 2)}
          delta={-12.5}
          icon={<Headphones size={20} />}
          periodLabel="all in progress"
          isLoading={isMetricsLoading}
        />
      </div>

      {/* Visualizations: Revenue Trend & Order Funnel */}
      <div className={styles.chartsGrid}>
        <ChartCard
          title="Revenue trend"
          subtitle="Daily gross order value (GOV) over the selected period"
        >
          <BklitAreaChart
            data={metrics?.revenueTrend || []}
            xDataKey="name"
            series={[{ key: 'revenue', name: 'Gross Revenue', color: 'var(--chart-1, #FF2B85)' }]}
            valueFormatter={(val) => `₹${(val / 100).toLocaleString('en-IN')}`}
            yTickFormatter={(val) => `₹${val / 100000}L`}
            height={260}
          />
        </ChartCard>

        <ChartCard
          title="Order pipeline funnel"
          subtitle="Active orders distributed by fulfillment stage"
        >
          <BklitBarChart
            data={metrics?.orderFunnel || []}
            layout="vertical"
            yDataKey="name"
            series={[{ key: 'count', name: 'Active Orders', color: 'var(--chart-1, #FF2B85)' }]}
            valueFormatter={(val) => `${val} orders`}
            height={260}
            barRadius={[0, 4, 4, 0]}
          />
        </ChartCard>
      </div>

      {/* Secondary Bklit Charts Row: Regional Sales Mix & Recipe Sales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        <ChartCard
          title="Regional sales mix"
          subtitle="Gross order value (GOV) share by active city hub"
        >
          <BklitDonutChart
            data={citySalesData}
            nameKey="name"
            valueKey="value"
            centerLabel="Hub Share"
            centerValue="100%"
            valueFormatter={(val) => `${val}%`}
            height={220}
            innerRadius={48}
            outerRadius={72}
          />
        </ChartCard>

        <ChartCard
          title="Top recipe sales volume"
          subtitle="Portion volume sold today across top macro meal preparations"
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
              <h2 className={styles.chartTitle}>Daily Trending Dishes</h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted, #6E636A)' }}>
                Ranked by volume sold today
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
                  <img
                    src={dish.images?.[0] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'}
                    alt={dish.name}
                    style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }}
                  />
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
