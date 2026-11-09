import React, { useState } from 'react';
import { AlertCircle, X, Database } from 'lucide-react';

export function SampleDataBanner() {
  const [dismissed, setDismissed] = useState(false);
  const isMock = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

  if (!isMock || dismissed) return null;

  return (
    <aside
      role="banner"
      style={{
        backgroundColor: 'var(--warning-bg)',
        borderBottom: '1px solid #FDE68A',
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '13px',
        color: '#92400E',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Database size={16} />
        <span>
          <strong>Mock Mode Active:</strong> Operating in Stage A with local simulated dataset. Telemetry and GPS coordinates are simulated.
        </span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        style={{
          background: 'none',
          border: 'none',
          color: '#92400E',
          cursor: 'pointer',
          padding: '2px',
        }}
        aria-label="Dismiss banner"
      >
        <X size={14} />
      </button>
    </aside>
  );
}

