import React, { useState } from 'react';
import styles from './dashboard.module.css';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../src/auth/AuthContext';
import { dashboardService, ordersService } from '../../src/services';
import { formatCurrency, formatNumber } from '../../src/utils/format';
import { KpiCard } from '../../src/components/common/KpiCard';
import { StatusBadge } from '../../src/components/common/StatusBadge';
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
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

export default function DashboardPage() {
  const router = useRouter();
  const { user, activeCityId } = useAuth();
  const [period, setPeriod] = useState('Today');

  const { data: metricsData, isLoading: isMetricsLoading } = useQuery({
    queryKey: ['dashboardMetrics', activeCityId],
    queryFn: () => dashboardService.getMetrics(activeCityId),
  });

  const { data: recentOrdersData, isLoading: isOrdersLoading } = useQuery({
    queryKey: ['recentOrders', activeCityId],
    queryFn: () => ordersService.getOrders({ cityId: activeCityId, limit: 5 }),
  });

  const metrics = metricsData?.data;
  const recentOrders = recentOrdersData?.data || [];

  return (
    <div className={styles.dashboardContainer}>
      {/* Page Title & Controls */}
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.pageTitle}>Operational Mission Control</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Real-time telemetry and financial summaries across active kitchens and raiders.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {['Today', 'Weekly', 'Monthly'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                border: '1px solid',
                borderColor: period === p ? 'var(--pink-500, #FF2B85)' : 'var(--border, #EDE3E8)',
                backgroundColor: period === p ? 'var(--pink-50, #FFF1F7)' : 'var(--surface, #FFFFFF)',
                color: period === p ? 'var(--pink-700, #BA0F5E)' : 'var(--text-body, #3B3338)',
                fontWeight: period === p ? 600 : 500,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* 8 Primary KPI Cards */}
      <div className={styles.kpiGrid}>
        <KpiCard
          title="Total Revenue (Gross)"
          value={formatCurrency(metrics?.totalRevenuePaise || 0)}
          delta={14.8}
          icon={<IndianRupee size={20} />}
          isLoading={isMetricsLoading}
          sparklineData={[{ val: 20 }, { val: 40 }, { val: 35 }, { val: 65 }, { val: 85 }]}
        />
        <KpiCard
          title="Orders Pipeline"
          value={formatNumber(metrics?.totalOrdersCount || 0)}
          delta={8.2}
          icon={<ShoppingBag size={20} />}
          isLoading={isMetricsLoading}
          sparklineData={[{ val: 10 }, { val: 18 }, { val: 15 }, { val: 24 }, { val: 32 }]}
        />
        <KpiCard
          title="Average Order Value"
          value={formatCurrency(metrics?.averageOrderValuePaise || 0)}
          delta={3.5}
          icon={<TrendingUp size={20} />}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Active Cloud Kitchens"
          value={`${metrics?.activeKitchensCount || 0} / ${metrics?.totalKitchensCount || 0}`}
          delta={0}
          icon={<Store size={20} />}
          periodLabel="All operational"
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Online Raiders"
          value={`${metrics?.onlineRaidersCount || 0} / ${metrics?.totalRaidersCount || 0}`}
          delta={5.4}
          icon={<Bike size={20} />}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="On-Time Delivery Rate"
          value={`${metrics?.onTimeDeliveryRate || 0}%`}
          delta={1.2}
          icon={<Clock size={20} />}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Open Support Tickets"
          value={String(metrics?.openTicketsCount || 0)}
          delta={-12.5}
          icon={<Headphones size={20} />}
          isLoading={isMetricsLoading}
        />
        <KpiCard
          title="Expansion Requests"
          value={String(metrics?.expansionRequestsCount || 0)}
          delta={24.0}
          icon={<MapPin size={20} />}
          isLoading={isMetricsLoading}
        />
      </div>

      {/* Visualizations: Revenue Trend & Order Funnel */}
      <div className={styles.chartsGrid}>
        <section className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2 className={styles.chartTitle}>Revenue Overview (₹)</h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Daily Gross Order Value (GOV)</span>
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics?.revenueTrend || []}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF2B85" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FF2B85" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6E636A" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#6E636A"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <Tooltip formatter={(value) => [`₹${(value / 100).toLocaleString('en-IN')}`, 'Revenue']} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#FF2B85"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#revenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2 className={styles.chartTitle}>Order Pipeline Funnel</h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Live status distribution</span>
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics?.statusFunnel || []} layout="vertical">
                <XAxis type="number" stroke="#6E636A" fontSize={12} />
                <YAxis dataKey="status" type="category" stroke="#6E636A" fontSize={12} width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="#FF5FA3" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recent Orders & Trending Menus */}
      <div className={styles.bottomGrid}>
        <section className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h2 className={styles.chartTitle}>Recent Order Requests</h2>
            <button
              type="button"
              onClick={() => router.push('/orders')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--pink-700)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              View All Orders <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '8px 12px' }}>Order ID</th>
                  <th style={{ padding: '8px 12px' }}>Customer</th>
                  <th style={{ padding: '8px 12px' }}>Kitchen</th>
                  <th style={{ padding: '8px 12px' }}>Amount</th>
                  <th style={{ padding: '8px 12px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                    onClick={() => router.push(`/orders/${order.id}`)}
                  >
                    <td style={{ padding: '12px', fontWeight: 600, color: 'var(--pink-700)' }}>
                      {order.id}
                    </td>
                    <td style={{ padding: '12px' }}>{order.customerName}</td>
                    <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{order.kitchenName}</td>
                    <td style={{ padding: '12px', fontWeight: 600 }}>{formatCurrency(order.total)}</td>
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

        {/* Daily Trending Menus Ranked List */}
        <section className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h2 className={styles.chartTitle}>Daily Trending Menus</h2>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Ranked by orders</span>
          </div>

          <div className={styles.trendingList}>
            {metrics?.trendingDishes?.map((dish, i) => (
              <div key={dish.id} className={styles.trendingItem}>
                <div className={styles.dishInfo}>
                  <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--pink-700)', width: '18px' }}>
                    #{i + 1}
                  </span>
                  <img
                    src={dish.images[0]}
                    alt={dish.name}
                    className={styles.dishThumb}
                    loading="lazy"
                  />
                  <div>
                    <div className={styles.dishName}>{dish.name}</div>
                    <div className={styles.dishCategory}>{dish.categoryName}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-strong)' }}>
                    {dish.unitsSold} sold
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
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

