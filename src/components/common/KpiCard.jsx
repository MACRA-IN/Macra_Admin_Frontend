import React from 'react';
import styles from './KpiCard.module.css';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';

/**
 * Standard KPI Card with Trend Sparkline and Delta
 * @param {Object} props
 * @param {string} props.title
 * @param {string} props.value
 * @param {number} [props.delta] - Percentage change e.g. 14.2 or -3.5
 * @param {string} [props.periodLabel='vs last week']
 * @param {React.ReactNode} [props.icon]
 * @param {Array<{ val: number }>} [props.sparklineData]
 * @param {boolean} [props.isLoading=false]
 */
export function KpiCard({
  title,
  value,
  delta,
  periodLabel = 'vs last week',
  icon,
  sparklineData,
  isLoading = false,
}) {
  const isPositive = delta !== undefined && delta >= 0;

  if (isLoading) {
    return (
      <div className={styles.card} aria-busy="true">
        <div style={{ height: '16px', width: '50%', backgroundColor: 'var(--border)', borderRadius: '4px' }} />
        <div style={{ height: '32px', width: '70%', backgroundColor: 'var(--border)', borderRadius: '6px', margin: '16px 0' }} />
        <div style={{ height: '12px', width: '40%', backgroundColor: 'var(--border)', borderRadius: '4px' }} />
      </div>
    );
  }

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        {icon && <div className={styles.iconWrapper}>{icon}</div>}
      </div>

      <div className={styles.body}>
        <div className={styles.value}>{value}</div>
        {sparklineData && sparklineData.length > 0 && (
          <div className={styles.sparklineContainer}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData}>
                <Line
                  type="monotone"
                  dataKey="val"
                  stroke={isPositive ? 'var(--success)' : 'var(--danger)'}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {delta !== undefined && (
        <div className={styles.footer}>
          <span className={isPositive ? styles.deltaPositive : styles.deltaNegative}>
            {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(delta)}%
          </span>
          <span className={styles.period}>{periodLabel}</span>
        </div>
      )}
    </article>
  );
}

