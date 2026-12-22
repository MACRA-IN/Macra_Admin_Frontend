import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react';
import styles from './login.module.css';
import { useAuth } from '../../src/auth/AuthContext';
import { AuthButton, InlineError, OtpInput, PhoneNumberInput } from '../../src/components/auth/AuthControls';

/** The admin OTP the backend issues and verifies. */
const OTP_LENGTH = 4;
const RESEND_SECONDS = 30;
const PHONE_PATTERN = /^[6-9]\d{9}$/;
const OFFLINE_MESSAGE = "You're offline. Check your internet connection and try again.";

const maskPhone = (phone) => `+91 ${'•'.repeat(Math.max(0, phone.length - 4))}${phone.slice(-4)}`;
const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

// Transport failures ("Network Error", "Failed to fetch", timeouts) get a plain message; anything
// the backend said (wrong code, not authorised, too many attempts) is shown as it is.
const NETWORK_MESSAGE = "We couldn't reach Macra. Check your connection and try again.";
const friendlyError = (err, fallback) => {
  const message = err?.message || '';
  if (!message) return fallback;
  return /network error|failed to fetch|networkerror|timeout|ECONN/i.test(message) ? NETWORK_MESSAGE : message;
};

function BrandPanel() {
  return (
    <section className={styles.brandPanel} aria-label="Macra Operations">
      <div className={styles.brandLogo}>
        <div className={styles.logoIcon} aria-hidden="true">M</div>
        <span className={styles.logoText}>MACRA</span>
      </div>
      <p className={styles.eyebrow}>Operations</p>

      <div className={styles.brandPitch}>
        <h1>
          Everything in
          <br />
          one place.
        </h1>
        <p>Manage your kitchens, orders and delivery operations with Macra.</p>
      </div>

      <svg className={styles.pattern} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
        {[80, 130, 180, 230, 280, 330].map((r) => (
          <circle key={r} cx="0" cy="400" r={r} fill="none" />
        ))}
      </svg>

      <div className={styles.brandFooter}>© {new Date().getFullYear()} Macra Technologies Pvt. Ltd.</div>
    </section>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { loginWithPhone, sendOtp } = useAuth();

  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [notice, setNotice] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const inFlight = useRef(false);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const requestCode = async (e) => {
    if (e) e.preventDefault();
    if (inFlight.current) return;
    if (!PHONE_PATTERN.test(phone)) {
      setPhoneError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (isOffline()) {
      (step === 'otp' ? setOtpError : setPhoneError)(OFFLINE_MESSAGE);
      return;
    }
    inFlight.current = true;
    setSending(true);
    setPhoneError('');
    setOtpError('');
    try {
      await sendOtp(phone);
      setNotice(step === 'otp' ? 'We sent a new code to your number.' : '');
      setOtp('');
      setStep('otp');
      setResendIn(RESEND_SECONDS);
    } catch (err) {
      const message = friendlyError(err, "We couldn't send the code. Please try again.");
      (step === 'otp' ? setOtpError : setPhoneError)(message);
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };

  const verifyCode = async (e) => {
    if (e) e.preventDefault();
    if (inFlight.current) return;
    if (otp.length !== OTP_LENGTH) {
      setOtpError(`Enter the ${OTP_LENGTH}-digit code.`);
      return;
    }
    if (isOffline()) {
      setOtpError(OFFLINE_MESSAGE);
      return;
    }
    inFlight.current = true;
    setVerifying(true);
    setOtpError('');
    setNotice('');
    try {
      await loginWithPhone(phone, otp);
      router.replace('/dashboard');
    } catch (err) {
      setOtpError(friendlyError(err, "That code didn't work. Check it and try again."));
    } finally {
      inFlight.current = false;
      setVerifying(false);
    }
  };

  const editPhone = () => {
    setStep('phone');
    setOtp('');
    setOtpError('');
    setNotice('');
  };

  return (
    <div className={styles.container}>
      <BrandPanel />

      <main className={styles.formPanel}>
        <div className={styles.workspaceTag}>Internal workspace</div>

        <div className={styles.mobileBrand}>
          <div className={styles.logoIcon} aria-hidden="true">M</div>
          <span className={styles.logoText}>MACRA</span>
        </div>

        <div className={styles.formArea}>
          {step === 'phone' ? (
            <form key="phone" className={styles.form} onSubmit={requestCode} noValidate>
              <header className={styles.formHeader}>
                <h2>Welcome back</h2>
                <p>Sign in to your Macra workspace.</p>
              </header>

              <PhoneNumberInput
                value={phone}
                onChange={(v) => {
                  setPhone(v);
                  setPhoneError('');
                }}
                error={phoneError}
                autoFocus
                disabled={sending}
              />

              <AuthButton loading={sending} loadingLabel="Sending code">
                Continue
              </AuthButton>
              <p id="auth-phone-help" className={styles.helper}>
                A verification code will be sent to your number.
              </p>
            </form>
          ) : (
            <form key="otp" className={styles.form} onSubmit={verifyCode} noValidate>
              <button type="button" className={styles.backLink} onClick={editPhone} disabled={verifying}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back</span>
              </button>

              <header className={styles.formHeader}>
                <h2>Verify your mobile number</h2>
                <p>
                  Enter the verification code sent to <strong>{maskPhone(phone)}</strong>
                </p>
              </header>

              <OtpInput
                length={OTP_LENGTH}
                value={otp}
                onChange={(v) => {
                  setOtp(v);
                  setOtpError('');
                }}
                error={otpError}
                disabled={verifying}
              />
              <InlineError message={!otpError ? notice : ''} tone="success" />

              <div className={styles.otpActions}>
                <button type="button" className={styles.textAction} onClick={editPhone} disabled={verifying}>
                  Edit mobile number
                </button>
                {resendIn > 0 ? (
                  <span className={styles.countdown} aria-live="polite">
                    Resend code in {resendIn}s
                  </span>
                ) : (
                  <button
                    type="button"
                    className={styles.textAction}
                    onClick={() => requestCode()}
                    disabled={sending || verifying}
                  >
                    {sending ? 'Sending…' : 'Resend code'}
                  </button>
                )}
              </div>

              <AuthButton loading={verifying} disabled={otp.length !== OTP_LENGTH} loadingLabel="Verifying code">
                Verify &amp; Sign In
              </AuthButton>
            </form>
          )}

          <hr className={styles.divider} />
          <div className={styles.trouble}>
            <strong>Unable to access your account?</strong>
            <br />
            <span>
              This application is exclusively available to authorized Macra team members. Please contact the Macra team for assistance with account access.
            </span>
            <br />
            <a
              href="mailto:support@macrafood.in?subject=Macra%20Admin%20Access%20Support"
              className={styles.adminContact}
              style={{ display: 'inline-block', marginTop: '6px', textDecoration: 'underline' }}
            >
              Contact Macra: support@macrafood.in
            </a>
          </div>
        </div>

        <p className={styles.authorized}>Authorized personnel only</p>
      </main>
    </div>
  );
}
