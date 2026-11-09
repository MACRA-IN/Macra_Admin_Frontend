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

