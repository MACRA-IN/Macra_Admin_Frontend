import React from 'react';
import { buildZones, formatRadius, zoneColor } from '../../utils/coverage';

/**
 * To-scale ring preview of a kitchen's delivery radius: one colour per 1 km zone, the kitchen at the centre.
 * It is a diagram, not a street map; the "Open in Google Maps" link shows the real surroundings.
 */
export function CoveragePreview({ radiusMeters, intervalMeters = 1000, enabled = true, center, size = 280 }) {
  const zones = buildZones(radiusMeters, intervalMeters);
  const half = size / 2;
  const pad = 26;
  const scale = zones.length ? (half - pad) / zones[zones.length - 1].outerMeters : 0;
  const label = zones.length
    ? `Delivery area preview: ${formatRadius(radiusMeters)} radius in ${zones.length} ${zones.length === 1 ? 'zone' : 'zones'}${enabled ? '' : ', turned off'}`
    : 'No delivery radius set';

  return (
    <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
      <svg
        width="100%"
        viewBox={`0 0 ${size} ${size}`}
        style={{ maxWidth: size, background: 'var(--surface-alt)', borderRadius: 12, border: '1px solid var(--border)', opacity: enabled ? 1 : 0.55 }}
        role="img"
        aria-label={label}>
        {/* faint grid so the scale reads as distance */}
        <line x1={half} y1={8} x2={half} y2={size - 8} stroke="var(--border)" strokeDasharray="2 4" />
        <line x1={8} y1={half} x2={size - 8} y2={half} stroke="var(--border)" strokeDasharray="2 4" />
        {[...zones].reverse().map((z) => {
          const r = z.outerMeters * scale;
          const color = zoneColor(z.zone);
          const outer = z.zone === zones.length;
          return (
            <g key={z.zone}>
              <circle cx={half} cy={half} r={r} fill={color} fillOpacity={0.05} stroke={color} strokeWidth={outer ? 2 : 1.5} strokeDasharray={outer ? undefined : '6 4'} />
              <g transform={`translate(${half + r * 0.7071}, ${half - r * 0.7071})`}>
                <rect x={-22} y={-10} width={44} height={20} rx={10} fill="#fff" stroke={color} />
                <text x={0} y={4} textAnchor="middle" fontSize={11} fontWeight={600} fill="#18181B">
                  {formatRadius(z.outerMeters)}
                </text>
              </g>
            </g>
          );
        })}
        <circle cx={half} cy={half} r={9} fill="#E60064" stroke="#fff" strokeWidth={3} />
        {!zones.length ? (
          <text x={half} y={half + 30} textAnchor="middle" fontSize={12} fill="var(--text-muted)">
            No radius set
          </text>
        ) : null}
      </svg>
      {zones.length ? (
        <figcaption style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', fontSize: 12, color: 'var(--text-body)' }}>
          {zones.map((z) => (
            <span key={z.zone} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span aria-hidden style={{ width: 10, height: 10, borderRadius: 5, background: zoneColor(z.zone) }} />
              Zone {z.zone}: {formatRadius(z.innerMeters) === '—' ? '0' : formatRadius(z.innerMeters)}–{formatRadius(z.outerMeters)}
            </span>
          ))}
        </figcaption>
      ) : null}
      {center ? (
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${center.latitude},${center.longitude}`}
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: 13, color: 'var(--pink-700)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>
          Open kitchen location in Google Maps
        </a>
      ) : null}
    </figure>
  );
}
