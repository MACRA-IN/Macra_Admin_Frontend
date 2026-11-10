import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { BklitTooltip } from './BklitTooltip';

/**
 * Bklit UI Composable Area Chart
 * @param {Object} props
 * @param {Array<Object>} props.data - Timeseries or category data
 * @param {string} [props.xDataKey="name"] - X-axis data key
 * @param {Array<{ key: string, name?: string, color?: string }>} [props.series] - Series definition
 * @param {Function} [props.valueFormatter] - Formatter for values
 * @param {Function} [props.yTickFormatter] - Formatter for Y-axis ticks
 * @param {number} [props.height=260] - Chart height
 * @param {boolean} [props.showGrid=true] - Whether to show subtle grid
 */
export function BklitAreaChart({
  data = [],
  xDataKey = 'name',
  series = [{ key: 'value', name: 'Value', color: 'var(--chart-1, #FF2B85)' }],
  valueFormatter,
  yTickFormatter,
  height = 260,
  showGrid = true,
  margin = { top: 10, right: 10, left: -10, bottom: 0 },
}) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={margin}>
          <defs>
            {series.map((s, idx) => {
              const color = s.color || `var(--chart-${idx + 1}, #FF2B85)`;
              const gradId = `bklit-area-grad-${s.key}-${idx}`;
              return (
                <linearGradient key={gradId} id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.01} />
                </linearGradient>
              );
            })}
          </defs>

          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--chart-grid-stroke, #E5E7EB)"
              vertical={false}
              opacity={0.7}
            />
          )}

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
            tickFormatter={yTickFormatter}
            dx={-4}
          />

          <Tooltip
            content={<BklitTooltip valueFormatter={valueFormatter} />}
            cursor={{
              stroke: 'var(--chart-crosshair, #9CA3AF)',
              strokeWidth: 1,
              strokeDasharray: '3 3',
            }}
          />

          {series.map((s, idx) => {
            const color = s.color || `var(--chart-${idx + 1}, #FF2B85)`;
            const gradId = `bklit-area-grad-${s.key}-${idx}`;
            return (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.name || s.key}
                stroke={color}
                strokeWidth={2}
                fill={`url(#${gradId})`}
                activeDot={{
                  r: 4.5,
                  fill: '#FFFFFF',
                  stroke: color,
                  strokeWidth: 2,
                }}
              />
            );
          })}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

