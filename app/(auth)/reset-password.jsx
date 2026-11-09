import React, { useState } from 'react';
import styles from './login.module.css';
import { useRouter, Link } from 'expo-router';
import { Input } from '../../src/components/forms/Input';
import { Button } from '../../src/components/common/Button';
import { Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);
    setIsSuccess(true);
  };

  return (
    <div className={styles.container}>
      <section className={styles.brandPanel}>
        <div className={styles.brandLogo}>
          <div className={styles.logoIcon}>M</div>
          <span className={styles.logoText}>MACRA</span>
        </div>
        <div className={styles.brandPitch}>
          <h1>Set New Password.</h1>
          <p>Choose a secure password adhering to corporate complexity rules.</p>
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
            <h2>Create New Password</h2>
            <p>Your new password must be different from previous passwords.</p>
          </div>

          {error && (
            <div style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</div>
          )}

          {isSuccess ? (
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
                <CheckCircle2 size={18} /> Password Updated Successfully
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-body)' }}>
                You can now log in using your newly created password.
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={() => router.replace('/(auth)/login')}
                style={{ marginTop: '8px' }}
              >
                Sign In Now
              </Button>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit}>
              <Input
                label="New Password"
                type="password"
                required
                leftIcon={<Lock size={16} />}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Input
                label="Confirm New Password"
                type="password"
                required
                leftIcon={<Lock size={16} />}
                placeholder="••••••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <Button type="submit" variant="primary" size="lg" isLoading={isLoading}>
                Update Password
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

