import React, { forwardRef } from 'react';
import styles from './Input.module.css';

export const Select = forwardRef(function Select(
  {
    label,
    required = false,
    error,
    helperText,
    options = [],
    id,
    className = '',
    children,
    ...rest
  },
  ref
) {
  const selectId = id || (label ? `select-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <div className={styles.fieldContainer}>
      {label && (
        <label htmlFor={selectId} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <div className={styles.inputWrapper}>
        <select
          ref={ref}
          id={selectId}
          className={`${styles.input} ${error ? styles.hasError : ''} ${className}`}
          aria-invalid={!!error}
          {...rest}
        >
          {children ? (
            children
          ) : (
            options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))
          )}
        </select>
      </div>
      {error && <span className={styles.errorText} role="alert">{error}</span>}
      {!error && helperText && <span className={styles.helperText}>{helperText}</span>}
    </div>
  );
});

