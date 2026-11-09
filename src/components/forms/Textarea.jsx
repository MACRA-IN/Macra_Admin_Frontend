import React, { forwardRef } from 'react';
import styles from './Input.module.css';

export const Textarea = forwardRef(function Textarea(
  {
    label,
    required = false,
    error,
    helperText,
    id,
    rows = 4,
    className = '',
    ...rest
  },
  ref
) {
  const textareaId = id || (label ? `textarea-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <div className={styles.fieldContainer}>
      {label && (
        <label htmlFor={textareaId} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={`${styles.input} ${error ? styles.hasError : ''} ${className}`}
        style={{ resize: 'vertical' }}
        aria-invalid={!!error}
        {...rest}
      />
      {error && <span className={styles.errorText} role="alert">{error}</span>}
      {!error && helperText && <span className={styles.helperText}>{helperText}</span>}
    </div>
  );
});

