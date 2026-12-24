import React, { useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { BklitTooltip } from './BklitTooltip';

/**
 * Bklit UI Donut Chart with PieCenter
 * Displays a clean ring with a center total or hovered breakdown and interactive legend.
 */
export function BklitDonutChart({
  data = [],
  nameKey = 'name',
  valueKey = 'value',
  valueFormatter,
  centerLabel = 'Total',
  centerValue,
  height = 240,
  innerRadius = 55,
  outerRadius = 80,
  showLegend = true,
}) {
  const [hoveredEntry, setHoveredEntry] = useState(null);

  const total = data.reduce((acc, curr) => acc + (curr[valueKey] || 0), 0);
  const displayVal = hoveredEntry ? hoveredEntry[valueKey] : centerValue !== undefined ? centerValue : total;
  const displayLbl = hoveredEntry ? hoveredEntry[nameKey] : centerLabel;
  const displayText = valueFormatter ? valueFormatter(displayVal) : displayVal.toLocaleString('en-IN');
  // Keep the centre readout inside the hole: shrink long amounts instead of covering the ring.
  const holeWidth = innerRadius * 2 - 16;
  const centerFontSize = Math.max(12, Math.min(20, Math.floor((holeWidth / String(displayText).length) * 1.7)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div style={{ position: 'relative', width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<BklitTooltip valueFormatter={valueFormatter} />} />
            <Pie
              data={data}
              dataKey={valueKey}
              nameKey={nameKey}
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              paddingAngle={3}
              stroke="none"
              onMouseEnter={(entry) => setHoveredEntry(entry)}
              onMouseLeave={() => setHoveredEntry(null)}
            >
              {data.map((entry, idx) => {
                const fill = entry.color || entry.fill || `var(--chart-${(idx % 5) + 1}, #FF2B85)`;
                const isHovered = hoveredEntry && hoveredEntry[nameKey] === entry[nameKey];
                return (
                  <Cell
                    key={`donut-slice-${idx}`}
                    fill={fill}
                    opacity={hoveredEntry && !isHovered ? 0.6 : 1}
                    style={{ transition: 'opacity 0.2s ease, transform 0.2s ease' }}
                  />
                );
              })}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center Readout (Bklit PieCenter) */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            pointerEvents: 'none',
            maxWidth: holeWidth,
          }}
        >
          <div
            style={{
              fontSize: `${centerFontSize}px`,
              fontWeight: 700,
              color: 'var(--text-strong, #111827)',
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1.1,
            }}
          >
            {displayText}
          </div>
          <div
            style={{
              fontSize: '11px',
              color: 'var(--text-muted, #6B7280)',
              marginTop: '3px',
              fontWeight: 500,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {displayLbl}
          </div>
        </div>
      </div>

      {/* Legend with Percentage shares */}
      {showLegend && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '12px',
            marginTop: '8px',
            padding: '0 8px',
          }}
        >
          {data.map((item, idx) => {
            const color = item.color || item.fill || `var(--chart-${(idx % 5) + 1}, #FF2B85)`;
            const pct = total > 0 ? ((item[valueKey] / total) * 100).toFixed(0) : '0';

            return (
              <div
                key={`legend-${idx}`}
                onMouseEnter={() => setHoveredEntry(item)}
                onMouseLeave={() => setHoveredEntry(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  color: 'var(--text-body, #374151)',
                  cursor: 'pointer',
                  opacity: hoveredEntry && hoveredEntry[nameKey] !== item[nameKey] ? 0.5 : 1,
                  transition: 'opacity 0.15s ease',
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '2px',
                    backgroundColor: color,
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontWeight: 500 }}>{item[nameKey]}</span>
                <span style={{ color: 'var(--text-muted, #6B7280)', fontVariantNumeric: 'tabular-nums', fontSize: '11px' }}>
                  ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

