import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { BklitTooltip } from './BklitTooltip';

/**
 * Bklit UI Clean Bar Chart
 * Supports horizontal and vertical orientations with rounded corners and custom tooltips.
 */
export function BklitBarChart({
  data = [],
  layout = 'horizontal', // 'horizontal' | 'vertical'
  xDataKey = 'name',
  yDataKey = 'value',
  series = [{ key: 'value', name: 'Value', color: 'var(--chart-1, #FF2B85)' }],
  valueFormatter,
  height = 260,
  showGrid = true,
  barRadius = [4, 4, 0, 0],
  barSize,
}) {
  const isVertical = layout === 'vertical';

  // Size the axes from the data so long category names and large amounts are never clipped.
  const truncate = (max) => (value) => {
    const text = String(value ?? '');
    return text.length > max ? `${text.slice(0, max - 1)}…` : text;
  };
  const longestCategory = data.reduce(
    (len, d) => Math.max(len, String(d[isVertical ? yDataKey : xDataKey] ?? '').length),
    0,
  );
  const maxValue = data.reduce(
    (m, d) => Math.max(m, ...series.map((s) => Number(d[s.key]) || 0)),
    0,
  );
  const valueLabelChars = String(valueFormatter ? valueFormatter(maxValue) : maxValue).length;
  const valueAxisWidth = Math.min(90, Math.max(32, valueLabelChars * 7 + 8));
  const categoryAxisWidth = Math.min(120, Math.max(48, Math.min(longestCategory, 16) * 6.6 + 8));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout={layout}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--chart-grid-stroke, #E5E7EB)"
              horizontal={!isVertical}
              vertical={isVertical}
              opacity={0.7}
            />
          )}

          {isVertical ? (
            <>
              <XAxis
                type="number"
                stroke="#9CA3AF"
                fontSize={11.5}
                tickLine={false}
                axisLine={{ stroke: '#E5E7EB' }}
                tickFormatter={valueFormatter}
              />
              <YAxis
                type="category"
                dataKey={yDataKey}
                stroke="#9CA3AF"
                fontSize={11.5}
                tickLine={false}
                axisLine={false}
                width={categoryAxisWidth}
                tickFormatter={truncate(16)}
                interval={0}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey={xDataKey}
                stroke="#9CA3AF"
                fontSize={11.5}
                tickLine={false}
                axisLine={{ stroke: '#E5E7EB' }}
                dy={6}
                tickFormatter={truncate(10)}
                interval="preserveStartEnd"
                minTickGap={4}
              />
              <YAxis
                stroke="#9CA3AF"
                fontSize={11.5}
                tickLine={false}
                axisLine={false}
                tickFormatter={valueFormatter}
                width={valueAxisWidth}
                dx={-4}
              />
            </>
          )}

          <Tooltip
            content={<BklitTooltip valueFormatter={valueFormatter} />}
            cursor={{ fill: 'rgba(0, 0, 0, 0.03)' }}
          />

          {series.map((s, idx) => {
            const defaultRadius = isVertical ? [0, 4, 4, 0] : [4, 4, 0, 0];
            const radius = barRadius || defaultRadius;
            const color = s.color || `var(--chart-${idx + 1}, #FF2B85)`;

            return (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.name || s.key}
                fill={color}
                radius={radius}
                barSize={barSize}
              >
                {/* Support entry-level custom fill if present in data item */}
                {data.map((entry, cellIdx) => (
                  <Cell
                    key={`bar-cell-${cellIdx}`}
                    fill={entry.fill || color}
                  />
                ))}
              </Bar>
            );
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

