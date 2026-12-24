import React from 'react';
import styles from './DataTable.module.css';
import { Pagination } from './Pagination';
import { EmptyState } from '../common/EmptyState';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

/**
 * Standard Sortable, Selectable, Responsive DataTable
 * @param {Object} props
 * @param {Array<{ key: string, label: string, sortable?: boolean, render?: Function }>} props.columns
 * @param {Array<Object>} props.data
 * @param {string} [props.keyField='id']
 * @param {boolean} [props.isLoading=false]
 * @param {string} [props.sortField]
 * @param {'asc' | 'desc'} [props.sortDirection='asc']
 * @param {Function} [props.onSort]
 * @param {Array<string>} [props.selectedIds=[]]
 * @param {Function} [props.onSelectRow]
 * @param {Function} [props.onSelectAll]
 * @param {Function} [props.onRowClick]
 * @param {number} [props.currentPage=1]
 * @param {number} [props.totalPages=1]
 * @param {number} [props.totalItems=0]
 * @param {number} [props.pageSize=10]
 * @param {Function} [props.onPageChange]
 * @param {string} [props.emptyTitle]
 * @param {string} [props.emptyDescription]
 */
export function DataTable({
  columns,
  data = [],
  keyField = 'id',
  isLoading = false,
  sortField,
  sortDirection = 'asc',
  onSort,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onRowClick,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  emptyTitle,
  emptyDescription,
}) {
  const hasSelection = Boolean(onSelectRow);
  const allSelected = data.length > 0 && selectedIds.length === data.length;

  if (isLoading) {
    return (
      <div className={styles.tableWrapper} aria-busy="true">
        <div style={{ padding: '24px' }}>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              style={{
                height: '40px',
                backgroundColor: 'var(--border)',
                opacity: 0.5,
                borderRadius: '6px',
                marginBottom: '12px',
                animation: 'pulse 1.5s infinite',
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <EmptyState
        title={emptyTitle || 'No records available'}
        description={emptyDescription || 'There are no items matching the selected criteria.'}
      />
    );
  }

  return (
    <div className={styles.tableWrapper}>
      {/* Desktop Table View */}
      <div className={styles.scrollArea} data-no-cards>
        <table className={styles.table}>
          <thead className={styles.thead}>
            <tr>
              {hasSelection && (
                <th style={{ width: '40px', padding: '12px 16px' }}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => onSelectAll && onSelectAll(e.target.checked)}
                    aria-label="Select all rows"
                  />
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sortField === col.key;
                return (
                  <th
                    key={col.key}
                    className={`${styles.th} ${col.sortable ? styles.thSortable : ''}`}
                    onClick={() => col.sortable && onSort && onSort(col.key)}
                  >
                    <div className={styles.thContent}>
                      <span>{col.label}</span>
                      {col.sortable && (
                        <span>
                          {isSorted ? (
                            sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                          ) : (
                            <ArrowUpDown size={14} style={{ opacity: 0.4 }} />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className={styles.tbody}>
            {data.map((row) => {
              const rowId = row[keyField];
              const isSelected = selectedIds.includes(rowId);

              return (
                <tr
                  key={rowId}
                  className={`${styles.tr} ${isSelected ? styles.trSelected : ''}`}
                  onClick={() => onRowClick && onRowClick(row)}
                  style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                >
                  {hasSelection && (
                    <td
                      style={{ width: '40px', padding: '14px 16px' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => onSelectRow(rowId, e.target.checked)}
                        aria-label={`Select row ${rowId}`}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className={styles.td}>
                      {col.render ? col.render(row[col.key], row) : row[col.key] ?? '-'}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card View */}
      <div className={styles.mobileCardList}>
        {data.map((row) => {
          const rowId = row[keyField];
          return (
            <div
              key={rowId}
              className={styles.mobileCard}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {columns.map((col) => (
                <div key={col.key} className={styles.mobileCardRow}>
                  <span className={styles.mobileCardLabel}>{col.label}</span>
                  <div>
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '-'}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {currentPage && totalPages && onPageChange && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}

