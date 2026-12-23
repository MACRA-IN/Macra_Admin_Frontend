import React, { useState } from 'react';
import styles from './login.module.css';
import { useRouter, Link } from 'expo-router';
import { Input } from '../../src/components/forms/Input';
import { Button } from '../../src/components/common/Button';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <div className={styles.container}>
      <section className={styles.brandPanel}>
        <div className={styles.brandLogo}>
          <div className={styles.logoIcon}>M</div>
          <span className={styles.logoText}>MACRA</span>
        </div>
        <div className={styles.brandPitch}>
          <h1>Security & Account Recovery.</h1>
          <p>
            Administrative accounts utilize strict password reset tokens with short expiry to ensure system integrity.
          </p>
        </div>
        <div className={styles.brandFooter}>
          © 2026 Macra Technologies Pvt. Ltd.
        </div>
      </section>

      <main className={styles.formPanel}>
        <div className={styles.formCard}>
          <Link
            href="/(auth)/login"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)', minHeight: '44px' }}
          >
            <ArrowLeft size={16} /> Back to Sign In
          </Link>

          <div className={styles.formHeader}>
            <h2>Account Recovery</h2>
            <p>
              Macra Admin uses authorized mobile OTP sign-in. Self-service password reset links are not enabled for security reasons.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#FFF1F6',
              border: '1px solid #FFCAE4',
              padding: '16px',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--pink-700, #C91666)', fontWeight: 600 }}>
              <CheckCircle2 size={18} /> Unable to access your account?
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-body)', lineHeight: 1.5 }}>
              This application is exclusively available to authorized Macra team members. Please sign in with your registered mobile OTP or contact the Macra team for assistance with account access.
            </p>
            <a
              href="mailto:support@macra.in?subject=Macra%20Admin%20Access%20Support"
              style={{
                color: 'var(--pink-700, #C91666)',
                fontWeight: 600,
                fontSize: '13px',
                textDecoration: 'underline',
                minHeight: '44px',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              Contact Macra: support@macra.in
            </a>
            <Button
              variant="primary"
              size="sm"
              onClick={() => router.replace('/(auth)/login')}
              style={{ marginTop: '4px' }}
            >
              Return to OTP Sign In
            </Button>
          </div>
          {false && submitted && (
            <div />
          )}
          {false && (
            <form className={styles.form} onSubmit={handleSubmit}>
              <Input
                label="Admin Email Address"
                type="email"
                required
                leftIcon={<Mail size={16} />}
                placeholder="yourname@macra.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Button type="submit" variant="primary" size="lg" isLoading={isLoading}>
                Send Reset Link
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

