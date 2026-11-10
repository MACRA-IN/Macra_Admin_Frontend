import React from 'react';
import styles from './Checkbox.module.css';

/**
 * Standard Accessible Checkbox
 * @param {Object} props
 * @param {string} props.label
 * @param {boolean} props.checked
 * @param {Function} props.onChange
 * @param {boolean} [props.disabled=false]
 */
export function Checkbox({ label, checked, onChange, disabled = false, ...props }) {
  return (
    <label className={`${styles.container} ${disabled ? styles.disabled : ''}`}>
      <input
        type="checkbox"
        className={styles.input}
        checked={checked}
        onChange={(e) => !disabled && onChange(e.target.checked)}
        disabled={disabled}
        {...props}
      />
      {label && <span>{label}</span>}
    </label>
  );
}

