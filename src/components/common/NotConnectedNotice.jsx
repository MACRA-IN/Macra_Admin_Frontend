import React from 'react';
import { Info } from 'lucide-react';
import { IS_MOCK } from '../../config/api';

/** Shown on modules that have no backend yet (real mode only), so nothing on screen is sample data. */
export function NotConnectedNotice({ feature, detail }) {
  if (IS_MOCK) return null;
  return (
    <div
      role="status"
      style={{
        display: 'flex',
        gap: '10px',
        alignItems: 'flex-start',
        padding: '12px 16px',
        borderRadius: 'var(--radius-md, 12px)',
        border: '1px solid #BFDBFE',
        backgroundColor: '#EFF6FF',
        color: '#1E3A8A',
        fontSize: '13px',
      }}
    >
      <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
      <span>
        <strong>{feature} is not connected yet.</strong>{' '}
        {detail || 'There is no backend for this module yet, so nothing here is live and changes cannot be saved.'}
      </span>
    </div>
  );
}
