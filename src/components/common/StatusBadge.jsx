import React from 'react';
import styles from './StatusBadge.module.css';

/**
 * Standard Status Badge Component
 * @param {Object} props
 * @param {'primary' | 'success' | 'warning' | 'danger' | 'info' | 'muted'} [props.variant='muted']
 * @param {string} props.children
 * @param {React.ReactNode} [props.icon]
 * @param {boolean} [props.showDot=true]
 * @param {string} [props.className]
 */
export function StatusBadge({
  variant = 'muted',
  children,
  icon,
  showDot = true,
  className = '',
}) {
  const variantClass = styles[`variant-${variant}`] || styles['variant-muted'];

  return (
    <span className={`${styles.badge} ${variantClass} ${className}`}>
      {icon ? (
        icon
      ) : showDot ? (
        <span className={styles.dot} aria-hidden="true" />
      ) : null}
      <span>{children}</span>
    </span>
  );
}

