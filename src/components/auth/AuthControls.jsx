import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import styles from './auth.module.css';

/** Field-level message; errors are announced (role=alert) and tied to the input via its id. */
export function InlineError({ id, message, tone = 'error' }) {
  if (!message) return null;
  const isError = tone === 'error';
  return (
    <p
      id={id}
      className={`${styles.inlineMessage} ${isError ? styles.inlineError : styles.inlineSuccess}`}
      role={isError ? 'alert' : 'status'}
    >
      {isError ? <AlertCircle size={14} aria-hidden="true" /> : <CheckCircle2 size={14} aria-hidden="true" />}
      <span>{message}</span>
    </p>
  );
}

/** Primary submit button: accessible pink, spinner inside while loading, blocks double submits. */
export function AuthButton({ children, loading = false, disabled = false, showArrow = false, loadingLabel = 'Please wait', ...rest }) {
  return (
    <button
      type="submit"
      className={styles.button}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <>
          <span className={styles.spinner} aria-hidden="true" />
          <span className={styles.srOnly}>{loadingLabel}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          {showArrow ? <ArrowRight size={16} aria-hidden="true" /> : null}
        </>
      )}
    </button>
  );
}

/** +91 mobile number field (numeric keyboard, digits only, max 10). */
export function PhoneNumberInput({ value, onChange, error, autoFocus, disabled }) {
  return (
    <div className={styles.field}>
      <label htmlFor="auth-phone" className={styles.label}>Mobile number</label>
      <div className={`${styles.phoneGroup} ${error ? styles.hasError : ''}`}>
        <span className={styles.countryCode} aria-hidden="true">+91</span>
        <input
          id="auth-phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          className={styles.phoneInput}
          placeholder="Enter your mobile number"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
          maxLength={10}
          autoFocus={autoFocus}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'auth-phone-error' : 'auth-phone-help'}
        />
      </div>
      <InlineError id="auth-phone-error" message={error} />
    </div>
  );
}

/**
 * One real input (paste, autofill and backspace work natively) drawn as separate digit slots.
 */
export function OtpInput({ length, value, onChange, onComplete, error, disabled }) {
  const inputRef = useRef(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (e) => {
    const clean = e.target.value.replace(/\D/g, '').slice(0, length);
    onChange(clean);
    if (clean.length === length && onComplete) onComplete(clean);
  };

  return (
    <div className={styles.field}>
      <label htmlFor="auth-otp" className={styles.label}>Verification code</label>
      <div className={styles.otpWrap}>
        <div className={styles.otpSlots} aria-hidden="true">
          {Array.from({ length }).map((_, i) => {
            const active = focused && (i === value.length || (value.length === length && i === length - 1));
            return (
              <span
                key={i}
                className={`${styles.otpSlot} ${value[i] ? styles.otpSlotFilled : ''} ${active ? styles.otpSlotActive : ''} ${error ? styles.otpSlotError : ''}`}
              >
                {value[i] || ''}
              </span>
            );
          })}
        </div>
        <input
          ref={inputRef}
          id="auth-otp"
          name="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={length}
          className={styles.otpInput}
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'auth-otp-error' : undefined}
        />
      </div>
      <InlineError id="auth-otp-error" message={error} />
    </div>
  );
}
