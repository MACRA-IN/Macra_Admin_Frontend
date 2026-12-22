import React, { useId } from 'react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';

/**
 * Bklit Trend Badge with directional arrow
 */
export function BklitTrendBadge({ value }) {
  if (value === undefined || value === null) return null;
  const isPositive = value >= 0;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '3px',
        padding: '2px 6px',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums',
        backgroundColor: isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
        color: isPositive ? '#059669' : '#DC2626',
        border: `1px solid ${isPositive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
      }}
    >
      <span>{isPositive ? '↑' : '↓'}</span>
      <span>{isPositive ? '+' : ''}{value.toFixed(1)}%</span>
    </span>
  );
}

/**
 * Bklit UI Stat Card with Integrated Sparkline
 * Based on Bklit's stat-card-area-01 component.
 */
export function BklitStatCard({
  title,
  value,
  trend,
  periodLabel,
  sparklineData = [],
  color = 'var(--chart-1, #FF2B85)',
  icon,
  height = 54,
}) {
  const hasSparkline = sparklineData && sparklineData.length > 0;
  const uid = useId().replace(/:/g, '');
  const gradId = `bklit-stat-grad-${uid}`;

  return (
    <div
      style={{
        backgroundColor: 'var(--surface, #FFFFFF)',
        border: '1px solid var(--border, #E5E7EB)',
        borderRadius: 'var(--radius-md, 12px)',
        padding: '16px 16px 0 16px',
        boxShadow: 'var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.05))',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      <div>
        {/* Top Header Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted, #6B7280)' }}>
            {title}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {trend !== undefined && <BklitTrendBadge value={trend} />}
            {icon && <span style={{ color: 'var(--text-muted, #9CA3AF)' }}>{icon}</span>}
          </div>
        </div>

        {/* Metric Value */}
        <div
          style={{
            fontSize: '24px',
            fontWeight: 700,
            color: 'var(--text-strong, #111827)',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-0.02em',
          }}
        >
          {value}
        </div>

        {/* Subtitle / Context */}
        {periodLabel && (
          <div style={{ fontSize: '12px', color: 'var(--text-muted, #6B7280)', marginTop: '2px' }}>
            {periodLabel}
          </div>
        )}
      </div>

      {/* Bleed-to-edge sparkline area chart at bottom */}
      {hasSparkline ? (
        <div style={{ height, margin: '10px -16px 0 -16px', overflow: 'hidden' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="val"
                stroke={color}
                strokeWidth={1.8}
                fill={`url(#${gradId})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div style={{ height: '16px' }} />
      )}
    </div>
  );
}

