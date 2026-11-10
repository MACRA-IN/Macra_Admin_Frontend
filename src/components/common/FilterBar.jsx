import React from 'react';
import styles from './FilterBar.module.css';
import { Search, X } from 'lucide-react';
import { Button } from './Button';

/**
 * Standard Filter & Search Bar
 * @param {Object} props
 * @param {string} props.searchValue
 * @param {Function} props.onSearchChange
 * @param {string} [props.searchPlaceholder='Search records...']
 * @param {React.ReactNode} [props.filters]
 * @param {number} [props.totalCount]
 * @param {Function} [props.onResetFilters]
 * @param {boolean} [props.hasActiveFilters=false]
 * @param {React.ReactNode} [props.actions]
 */
export function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters,
  totalCount,
  onResetFilters,
  hasActiveFilters = false,
  actions,
}) {
  return (
    <div className={styles.filterBar}>
      <div className={styles.leftGroup}>
        {onSearchChange && (
          <div className={styles.searchWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder={searchPlaceholder}
              value={searchValue || ''}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label={searchPlaceholder}
            />
          </div>
        )}

        {filters && <div className={styles.filtersGroup}>{filters}</div>}

        {hasActiveFilters && onResetFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            leftIcon={<X size={14} />}
          >
            Clear Filters
          </Button>
        )}
      </div>

      <div className={styles.rightGroup}>
        {totalCount !== undefined && (
          <span className={styles.countText}>
            Showing <strong>{totalCount}</strong> results
          </span>
        )}
        {actions}
      </div>
    </div>
  );
}

