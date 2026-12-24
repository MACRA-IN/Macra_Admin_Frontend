/**
 * Delivery-radius helpers shared by the coverage page and its preview. The server is authoritative: these
 * only mirror its zone rule (zoneCount = ceil(R / interval), outer = min(n * interval, R)) for the preview.
 */

// One colour per ring, same order as the Rider app so zone 2 looks the same everywhere.
export const ZONE_COLORS = ['#16A34A', '#D97706', '#E60064', '#7C3AED', '#0891B2', '#DB2777', '#4D7C0F', '#9333EA'];

export const zoneColor = (zone) => ZONE_COLORS[(Math.max(1, Number(zone) || 1) - 1) % ZONE_COLORS.length];

export const RADIUS_PRESETS_KM = [1, 2, 3, 4, 5];

export function buildZones(radiusMeters, intervalMeters = 1000) {
  const radius = Number(radiusMeters);
  const interval = Number(intervalMeters) > 0 ? Number(intervalMeters) : 1000;
  if (!Number.isFinite(radius) || radius <= 0) return [];
  const count = Math.ceil(radius / interval);
  return Array.from({ length: count }, (_, i) => ({
    zone: i + 1,
    innerMeters: i * interval,
    outerMeters: Math.min((i + 1) * interval, radius),
  }));
}

/** "2 km", "2.5 km", "800 m". */
export function formatRadius(meters) {
  const m = Number(meters);
  if (!Number.isFinite(m) || m <= 0) return '—';
  if (m < 1000) return `${Math.round(m)} m`;
  const km = m / 1000;
  return `${parseFloat(km.toFixed(2))} km`;
}

/**
 * Parse the kilometre input. Accepts "2", "2.5", "2,5". Returns { meters } or { error }.
 * The server applies the same limits; this only gives an early, readable message.
 */
export function parseRadiusKm(input, { minRadiusMeters = 500, maxRadiusMeters = 15000 } = {}) {
  const raw = String(input ?? '').trim().replace(',', '.');
  if (!raw) return { error: 'Enter a maximum road delivery distance.' };
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return { error: 'Use a number in kilometres, up to 2 decimals (for example 2 or 2.5).' };
  const meters = Math.round(Number(raw) * 1000);
  if (meters < minRadiusMeters || meters > maxRadiusMeters) {
    return { error: `Choose between ${formatRadius(minRadiusMeters)} and ${formatRadius(maxRadiusMeters)}.` };
  }
  return { meters };
}

export const metersToKmInput = (meters) => {
  const m = Number(meters);
  if (!Number.isFinite(m) || m <= 0) return '';
  return String(Math.round(m / 10) / 100);
};

/** Human text for the confirmation dialog. */
export function describeChange(kitchenName, fromMeters, toMeters, enabled) {
  if (!enabled) return `Road-distance delivery will be turned off for ${kitchenName}. Customers will be matched by its existing service zone only.`;
  const to = formatRadius(toMeters);
  const from = fromMeters ? `from ${formatRadius(fromMeters)} ` : '';
  return `Change the maximum two-wheeler road delivery distance for ${kitchenName} ${from}to ${to}. New orders and address checks use it immediately. Existing confirmed orders are not affected.`;
}

export const COVERAGE_APPROX_NOTE = 'Coverage area visualization is approximate. Individual address two-wheeler road route validation is authoritative.';
