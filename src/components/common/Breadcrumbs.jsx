import React from 'react';
import styles from './Breadcrumbs.module.css';
import { Link } from 'expo-router';
import { ChevronRight } from 'lucide-react';

/**
 * Reusable Breadcrumbs Trail
 * @param {Object} props
 * @param {Array<{ label: string, href?: string }>} props.items
 */
export function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div key={item.label} className={styles.item}>
            {index > 0 && <ChevronRight size={12} className={styles.separator} />}
            {isLast || !item.href ? (
              <span className={styles.current} aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </span>
            ) : (
              <Link href={item.href} className={styles.link}>
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}

