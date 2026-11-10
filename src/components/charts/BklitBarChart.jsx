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

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout={layout}
          margin={{ top: 10, right: 10, left: isVertical ? 20 : -10, bottom: 0 }}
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
                width={85}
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
              />
              <YAxis
                stroke="#9CA3AF"
                fontSize={11.5}
                tickLine={false}
                axisLine={false}
                tickFormatter={valueFormatter}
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

