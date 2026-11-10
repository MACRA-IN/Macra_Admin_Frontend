import React from 'react';
import styles from './ChartCard.module.css';

/**
 * Standard Reusable Chart Container Card
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {React.ReactNode} [props.actions]
 * @param {React.ReactNode} props.children
 * @param {number} [props.height=280]
 */
export function ChartCard({
  title,
  subtitle,
  actions,
  children,
  height = 280,
}) {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>

      <div className={styles.chartContainer} style={{ height }}>
        {children}
      </div>
    </section>
  );
}

