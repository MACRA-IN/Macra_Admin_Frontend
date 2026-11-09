import React, { useState } from 'react';
import styles from './login.module.css';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../../src/auth/AuthContext';
import { Input } from '../../src/components/forms/Input';
import { Button } from '../../src/components/common/Button';
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('superadmin@macra.in');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      router.replace('/dashboard');
    } catch (err) {
      setError('Invalid email or password. Please try again.');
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
            Centralized operations management, cloud-kitchen monitoring, live rider dispatch telemetry, and financial settlement across India's premier macro cloud-kitchen ecosystem.
          </p>
        </div>

        <div className={styles.brandFooter}>
          © 2026 Macra Technologies Pvt. Ltd. Confidential & Internal Use Only.
        </div>
      </section>

      {/* Form Right Panel */}
      <main className={styles.formPanel}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h2>Sign In to Macra Admin</h2>
            <p>Enter your administrative credentials to continue</p>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger)',
                border: '1px solid #FECACA',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              role="alert"
            >
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              type="email"
              required
              leftIcon={<Mail size={16} />}
              placeholder="e.g. yourname@macra.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              required
              leftIcon={<Lock size={16} />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Link href="/(auth)/forgot-password" className={styles.forgotLink}>
              Forgot password?
            </Link>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              style={{ marginTop: '8px' }}
            >
              Sign In
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}

