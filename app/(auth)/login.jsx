import React, { useState, useRef, useEffect } from 'react';
import styles from './login.module.css';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/components/common/Button';
import {
  Phone,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  KeyRound,
  RotateCcw,
} from 'lucide-react';

// Mock mode keeps the 6-digit demo OTP; the real staff auth service issues 4-digit codes.
const IS_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== 'false';
const OTP_LENGTH = IS_MOCK ? 6 : 4;
const emptyOtp = () => Array(OTP_LENGTH).fill('');

export default function LoginPage() {
  const router = useRouter();
  const { loginWithPhone, sendOtp } = useAuth();

  // Phone OTP Flow States: 'PHONE_INPUT' or 'OTP_INPUT'
  const [phoneStep, setPhoneStep] = useState('PHONE_INPUT');
  const [phone, setPhone] = useState(IS_MOCK ? '9876543210' : '');
  const [otpDigits, setOtpDigits] = useState(emptyOtp);
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);

  // Shared States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // OTP Input Refs for auto-advancing focus
  const otpRefs = useRef([]);

  // Countdown timer for OTP Resend
  useEffect(() => {
    let interval = null;
    if (isTimerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerActive(false);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timerSeconds]);

  // Handle Phone Number Format & Input
  const handlePhoneChange = (e) => {
    const rawVal = e.target.value.replace(/\D/g, '');
    if (rawVal.length <= 10) {
      setPhone(rawVal);
      setError('');
    }
  };

  // Step 1: Send OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await sendOtp(phone);
      setOtpDigits(emptyOtp());
      setPhoneStep('OTP_INPUT');
      setSuccessMsg('Verification code sent to +91 ' + phone);
      setTimerSeconds(30);
      setIsTimerActive(true);
      setTimeout(() => {
        if (otpRefs.current[0]) otpRefs.current[0].focus();
      }, 100);
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Handle OTP Digit Change
  const handleOtpDigitChange = (index, value) => {
    const cleanValue = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = cleanValue;
    setOtpDigits(newDigits);
    setError('');

    // Advance to next input box
    if (cleanValue && index < OTP_LENGTH - 1 && otpRefs.current[index + 1]) {
      otpRefs.current[index + 1].focus();
    }
  };

  // Handle Backspace navigation in OTP
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1].focus();
    }
  };

  // Handle OTP Paste
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pastedData) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < OTP_LENGTH; i++) {
      newDigits[i] = pastedData[i] || '';
    }
    setOtpDigits(newDigits);

    const focusIndex = Math.min(pastedData.length, OTP_LENGTH - 1);
    if (otpRefs.current[focusIndex]) {
      otpRefs.current[focusIndex].focus();
    }
  };

  // Quick Fill Demo OTP
  const handleQuickFillDemoOtp = () => {
    setOtpDigits(['1', '2', '3', '4', '5', '6']);
    setError('');
    if (otpRefs.current[5]) otpRefs.current[5].focus();
  };

  // Step 2: Verify OTP & Sign In
  const handleVerifyOtp = async (e) => {
    if (e) e.preventDefault();
    const fullOtp = otpDigits.join('');

    if (fullOtp.length < OTP_LENGTH) {
      setError(`Please enter all ${OTP_LENGTH} digits of the OTP.`);
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await loginWithPhone(phone, fullOtp);
      router.replace('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Branded Left Hero Panel */}
      <section className={styles.brandPanel}>
        <div className={styles.brandLogo}>
          <div className={styles.logoIcon}>M</div>
          <span className={styles.logoText}>MACRA</span>
        </div>

        <div className={styles.brandPitch}>
          <h1>Mission Control for Healthy Living.</h1>
          <p>
            Centralized operations management, cloud-kitchen monitoring, live rider dispatch
            telemetry, and financial settlement across India's premier macro cloud-kitchen
            ecosystem.
          </p>

          <div className={styles.featuresList}>
            <div className={styles.featureItem}>
              <span className={styles.featureIcon}>
                <ShieldCheck size={16} />
              </span>
              <span>Secure 2FA OTP Authentication for authorized staff</span>
            </div>
            <div className={styles.featureItem}>
              <span className={styles.featureIcon}>
                <Sparkles size={16} />
              </span>
              <span>Real-time kitchen telemetry & automated SLA alerts</span>
            </div>
            <div className={styles.featureItem}>
              <span className={styles.featureIcon}>
                <KeyRound size={16} />
              </span>
              <span>City-scoped role-based access control (RBAC)</span>
            </div>
          </div>
        </div>

        <div className={styles.brandFooter}>
          © 2026 Macra Technologies Pvt. Ltd. Confidential & Internal Use Only.
        </div>
      </section>

      {/* Right Form Panel */}
      <main className={styles.formPanel}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <div className={styles.phoneBadgeIcon}>
              <Phone size={20} color="var(--pink-600, #E01572)" />
            </div>
            <h2>Sign In to Macra Admin</h2>
            <p>
              {phoneStep === 'PHONE_INPUT'
                ? 'Enter your registered mobile number to receive a secure OTP'
                : `Enter the ${OTP_LENGTH}-digit verification code sent to your phone`}
            </p>
          </div>

          {/* Error Message Banner */}
          {error && (
            <div
              style={{
                backgroundColor: 'var(--danger-bg, #FEF2F2)',
                color: 'var(--danger, #DC2626)',
                border: '1px solid #FECACA',
                padding: '12px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              role="alert"
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {/* Success Message Banner */}
          {successMsg && !error && phoneStep === 'OTP_INPUT' && (
            <div
              style={{
                backgroundColor: '#ECFDF5',
                color: '#065F46',
                border: '1px solid #A7F3D0',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* PHONE & OTP FORM */}
          {phoneStep === 'PHONE_INPUT' ? (
            /* Step 1: Phone Number Input Form */
            <form className={styles.form} onSubmit={handleSendOtp}>
              <div className={styles.phoneFieldGroup}>
                <label htmlFor="admin-phone-input" className={styles.phoneFieldLabel}>
                  Mobile Number <span style={{ color: 'var(--pink-600)' }}>*</span>
                </label>
                <div className={styles.phoneInputWrapper}>
                  <div className={styles.countryBadge}>
                    <span>+91</span>
                  </div>
                  <input
                    id="admin-phone-input"
                    type="tel"
                    className={styles.phoneNativeInput}
                    placeholder="98765 43210"
                    value={phone}
                    onChange={handlePhoneChange}
                    maxLength={10}
                    required
                    autoFocus
                  />
                </div>
              </div>

              {/* Mock Mode Developer Tip */}
              {IS_MOCK && (
              <div className={styles.demoCard}>
                <div className={styles.demoCardHeader}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <KeyRound size={13} />
                    <span>Demo credentials</span>
                  </span>
                </div>
                <div>
                  Default account: <strong>+91 98765 43210</strong> (verification OTP is <strong>123456</strong>)
                </div>
              </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                style={{ marginTop: '4px' }}
              >
                <span>Get Verification Code</span>
                <ArrowRight size={16} style={{ marginLeft: '8px' }} />
              </Button>
            </form>
          ) : (
            /* Step 2: OTP Verification Form */
            <form className={styles.form} onSubmit={handleVerifyOtp}>
              <div className={styles.otpHeaderBox}>
                <div className={styles.otpTargetText}>
                  <span className={styles.otpTargetLabel}>Code sent to</span>
                  <span className={styles.otpTargetPhone}>+91 {phone}</span>
                </div>
                <button
                  type="button"
                  className={styles.changePhoneButton}
                  onClick={() => {
                    setPhoneStep('PHONE_INPUT');
                    setError('');
                    setSuccessMsg('');
                  }}
                >
                  <ArrowLeft size={13} style={{ display: 'inline', marginRight: 4 }} />
                  Change
                </button>
              </div>

              <div className={styles.phoneFieldGroup}>
                <label className={styles.phoneFieldLabel}>
                  Enter {OTP_LENGTH}-Digit OTP <span style={{ color: 'var(--pink-600)' }}>*</span>
                </label>

                {/* OTP Digit Input Boxes */}
                <div className={styles.otpInputsContainer} onPaste={handleOtpPaste}>
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (otpRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      className={`${styles.otpDigitInput} ${
                        digit ? styles.otpDigitInputFilled : ''
                      }`}
                      value={digit}
                      onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`OTP Digit ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Resend & Quick Fill Actions */}
              <div className={styles.otpActionsRow}>
                <div className={styles.resendText}>
                  {isTimerActive ? (
                    <span>Resend OTP in <strong>{timerSeconds}s</strong></span>
                  ) : (
                    <button
                      type="button"
                      className={styles.resendButton}
                      onClick={() => handleSendOtp()}
                      disabled={isLoading}
                    >
                      <RotateCcw size={12} style={{ display: 'inline', marginRight: 4 }} />
                      Resend OTP
                    </button>
                  )}
                </div>

                {IS_MOCK && (
                  <button
                    type="button"
                    className={styles.quickFillBtn}
                    onClick={handleQuickFillDemoOtp}
                  >
                    Fill Demo OTP (123456)
                  </button>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                style={{ marginTop: '6px' }}
              >
                <ShieldCheck size={18} style={{ marginRight: '8px' }} />
                <span>Verify & Sign In</span>
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
