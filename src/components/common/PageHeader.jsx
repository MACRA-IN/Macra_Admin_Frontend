import React from 'react';
import styles from './PageHeader.module.css';
import { Breadcrumbs } from './Breadcrumbs';

/**
 * Standard Page Header for all Admin Modules
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {Array<{ label: string, href?: string }>} [props.breadcrumbs]
 * @param {React.ReactNode} [props.actions]
 * @param {React.ReactNode} [props.children]
 */
export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
  children,
}) {
  return (
    <header className={styles.headerContainer}>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}

      <div className={styles.topRow}>
        <div className={styles.titleArea}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>

        {actions && <div className={styles.actionsArea}>{actions}</div>}
      </div>

      {children}
    </header>
  );
}

