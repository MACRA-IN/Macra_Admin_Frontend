import React, { createContext, useContext, useState, useCallback } from 'react';
import styles from './Toast.module.css';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ title, message, type = 'info', duration = 4000 }) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type, duration }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const icons = {
    success: <CheckCircle2 size={18} color="var(--success)" className={styles.toastIcon} />,
    warning: <AlertTriangle size={18} color="var(--warning)" className={styles.toastIcon} />,
    danger: <AlertCircle size={18} color="var(--danger)" className={styles.toastIcon} />,
    info: <Info size={18} color="var(--info)" className={styles.toastIcon} />,
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <aside aria-live="polite" className={styles.toastContainer}>
        {toasts.map((toast) => (
          <div key={toast.id} className={styles.toast} role="alert">
            <div className={styles.toastContent}>
              {icons[toast.type] || icons.info}
              <div className={styles.toastBody}>
                {toast.title && <div className={styles.toastTitle}>{toast.title}</div>}
                {toast.message && <div className={styles.toastMessage}>{toast.message}</div>}
              </div>
              <button
                type="button"
                className={styles.toastCloseBtn}
                onClick={() => removeToast(toast.id)}
                aria-label="Close notification"
              >
                <X size={16} />
              </button>
            </div>
            {toast.duration > 0 && (
              <div
                className={styles.progressBar}
                style={{
                  animationDuration: `${toast.duration}ms`,
                  backgroundColor: toast.type === 'danger' ? 'var(--danger)' : 'var(--pink-500)',
                }}
              />
            )}
          </div>
        ))}
      </aside>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

