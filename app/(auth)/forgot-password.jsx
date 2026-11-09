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
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);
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
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}
          >
            <ArrowLeft size={16} /> Back to Sign In
          </Link>

          <div className={styles.formHeader}>
            <h2>Reset Password</h2>
            <p>Enter your corporate admin email to receive a password reset link.</p>
          </div>

          {submitted ? (
            <div
              style={{
                backgroundColor: 'var(--success-bg)',
                border: '1px solid #BBF7D0',
                padding: '16px',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontWeight: 600 }}>
                <CheckCircle2 size={18} /> Password Reset Link Sent
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-body)' }}>
                If an active account exists for <strong>{email}</strong>, you will receive instructions within 2 minutes.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.replace('/(auth)/login')}
                style={{ marginTop: '8px' }}
              >
                Return to Login
              </Button>
            </div>
          ) : (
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

