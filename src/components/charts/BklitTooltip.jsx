import React from 'react';

/**
 * Bklit UI High-Precision Tooltip
 * Renders a floating, high-contrast tooltip box with colored indicator dots,
 * clean typography, and tabular figures.
 */
export function BklitTooltip({
  active,
  payload,
  label,
  valueFormatter,
  labelFormatter,
}) {
  if (!active || !payload || !payload.length) return null;

  const displayLabel = labelFormatter ? labelFormatter(label) : label;

  return (
    <div
      style={{
        backgroundColor: 'var(--chart-tooltip-bg, #111827)',
        border: '1px solid var(--chart-tooltip-border, rgba(255, 255, 255, 0.12))',
        borderRadius: '6px',
        padding: '8px 12px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 4px 6px -2px rgba(0, 0, 0, 0.15)',
        color: 'var(--chart-tooltip-text, #F9FAFB)',
        fontSize: '12px',
        minWidth: '130px',
        pointerEvents: 'none',
      }}
    >
      {displayLabel && (
        <div
          style={{
            color: '#9CA3AF',
            fontSize: '11px',
            fontWeight: 500,
            marginBottom: '6px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            paddingBottom: '4px',
          }}
        >
          {displayLabel}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {payload.map((entry, idx) => {
          const color = entry.color || entry.fill || entry.stroke || 'var(--chart-1, #FF2B85)';
          const formattedValue = valueFormatter
            ? valueFormatter(entry.value, entry.name, entry)
            : typeof entry.value === 'number'
            ? entry.value.toLocaleString('en-IN')
            : entry.value;

          return (
            <div
              key={`tooltip-item-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '999px',
                    backgroundColor: color,
                    flexShrink: 0,
                  }}
                />
                <span style={{ color: '#D1D5DB', fontSize: '11.5px' }}>
                  {entry.name || 'Value'}
                </span>
              </div>
              <span
                style={{
                  fontWeight: 600,
                  color: '#FFFFFF',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formattedValue}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

