import React from 'react';
import styles from './Button.module.css';

/**
 * Standard Accessible Button Component
 * @param {Object} props
 * @param {'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'} [props.variant='primary']
 * @param {'sm' | 'md' | 'lg' | 'icon'} [props.size='md']
 * @param {boolean} [props.isLoading=false]
 * @param {boolean} [props.disabled=false]
 * @param {React.ReactNode} [props.leftIcon]
 * @param {React.ReactNode} [props.rightIcon]
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 * @param {Function} [props.onClick]
 * @param {'button' | 'submit' | 'reset'} [props.type='button']
 */
export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const variantClass = styles[`variant-${variant}`] || styles['variant-primary'];
  const sizeClass = styles[`size-${size}`] || styles['size-md'];

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${styles.button} ${variantClass} ${sizeClass} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        leftIcon && <span className={styles.iconWrapper}>{leftIcon}</span>
      )}
      {children}
      {!isLoading && rightIcon && <span className={styles.iconWrapper}>{rightIcon}</span>}
    </button>
  );
}

