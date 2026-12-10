import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../src/auth/AuthContext';
import { dashboardService } from '../../../src/services';
import { formatCurrency, formatNumber } from '../../../src/utils/format';
import { exportToCsv } from '../../../src/utils/csv';
import { Button } from '../../../src/components/common/Button';
import { Select } from '../../../src/components/forms/Select';
import { Download, TrendingUp, DollarSign, ShoppingBag, Utensils } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const PIE_COLORS = ['#FF2B85', '#FF5FA3', '#FF9CC8', '#BA0F5E', '#8C0B47'];

export default function AnalyticsPage() {
  const { activeCityId } = useAuth();
  const [period] = useState('7d');

  const { data } = useQuery({
    queryKey: ['analyticsData', activeCityId, period],
    queryFn: () => dashboardService.getMetrics(activeCityId),
  });

  const metrics = data?.data;

  const categoryBuckets = new Map();
  for (const dish of metrics?.trendingDishes || []) {
    const label = dish.categoryName || 'Uncategorized';
    categoryBuckets.set(label, (categoryBuckets.get(label) || 0) + (dish.unitsSold || 0));
  }
  const totalUnits = [...categoryBuckets.values()].reduce((sum, v) => sum + v, 0);
  const categoryShare = [...categoryBuckets].map(([name, units], idx) => ({
    name,
    units,
    value: totalUnits > 0 ? Math.round((units / totalUnits) * 100) : 0,
    color: PIE_COLORS[idx % PIE_COLORS.length],
  }));

  const handleExport = () => {
    exportToCsv('macra-sales-analytics', metrics?.revenueTrend || [], [
      { key: 'name', label: 'Day' },
      { key: 'revenue', label: 'Revenue (Paise)' },
      { key: 'orders', label: 'Orders' },
    ]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-strong)' }}>
            Sales & Operational Analytics
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Multi-dimensional reporting across revenue streams, order density, and category performance.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="outline" leftIcon={<Download size={16} />} onClick={handleExport}>
            Export Report (CSV)
          </Button>
        </div>
      </div>

      {/* Grid: 2 Large Analytical Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
        {/* City-Wise Sales Performance */}
        <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
            Daily Sales Volume by Facility (₹)
          </h2>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics?.revenueTrend || []}>
                <XAxis dataKey="name" stroke="#6E636A" fontSize={12} />
                <YAxis stroke="#6E636A" fontSize={12} tickFormatter={(val) => `₹${val / 1000}k`} />
                <Tooltip formatter={(value) => [`₹${(value / 100).toLocaleString('en-IN')}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="var(--pink-500)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Nutritional Category Share Pie */}
        <div style={{ backgroundColor: 'var(--surface)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
            Category Revenue Share (%)
          </h2>
          <div style={{ width: '100%', height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {categoryShare.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryShare}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryShare.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                No category sales recorded yet.
              </span>
            )}
          </div>
          {categoryShare.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '12px', marginTop: '8px' }}>
              {categoryShare.map((c) => (
                <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: c.color }} />
                  <span>{c.name} ({c.value}%)</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

