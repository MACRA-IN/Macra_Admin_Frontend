import React from 'react';

export function Skeleton({ width = '100%', height = '20px', borderRadius = '6px', className = '', style = {} }) {
  return (
    <div
      className={className}
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: 'var(--border)',
        opacity: 0.7,
        animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

export function AdminTableSkeleton({ rows = 6 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr 1fr 1fr 0.8fr', gap: '12px', alignItems: 'center', padding: '6px 0' }}>
          <Skeleton height="16px" width="80%" />
          <Skeleton height="16px" width="90%" />
          <Skeleton height="22px" width="75%" borderRadius="999px" />
          <Skeleton height="16px" width="70%" />
          <Skeleton height="28px" width="100%" borderRadius="8px" />
        </div>
      ))}
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Skeleton width="45%" height="12px" />
            <Skeleton width="35%" height="28px" />
            <Skeleton width="65%" height="12px" />
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
          <Skeleton width="30%" height="16px" style={{ marginBottom: '14px' }} />
          <Skeleton width="100%" height="220px" borderRadius="10px" />
        </div>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
          <Skeleton width="50%" height="16px" style={{ marginBottom: '14px' }} />
          <Skeleton width="100%" height="220px" borderRadius="10px" />
        </div>
      </div>
      <AdminTableSkeleton rows={5} />
    </div>
  );
}
