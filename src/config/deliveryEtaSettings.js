/**
 * Settings > Delivery time: the policy knobs of the customer delivery-time estimate (server section "deliveryEta").
 * Ranges mirror the backend validation in macra-server admin-console/routes.js (SETTINGS_SCHEMAS.deliveryEta);
 * the backend is authoritative. Defaults are the values the estimate used before they were settings.
 * See macra-server docs/eta-design.md.
 */

/** @typedef {{ key: string, label: string, min: number, max: number, step?: number, int?: boolean, helperText: string }} EtaField */

/** @type {{ title: string, description: string, fields: EtaField[] }[]} */
export const DELIVERY_ETA_GROUPS = [
  {
    title: 'Estimate policy',
    description: 'Applied to every estimate the customer app shows (home, cart, checkout and order tracking).',
    fields: [
      { key: 'extraItemMinutes', label: 'Extra minutes per additional dish', min: 0, max: 10, step: 0.5, helperText: 'Added for each distinct dish after the longest one. Default 1.' },
      { key: 'handoverMinutes', label: 'Handover at the door (minutes)', min: 0, max: 15, step: 0.5, helperText: 'Parking, lift, handing over the bag. Default 2.' },
      { key: 'etaBandMinutes', label: 'Range width (minutes)', min: 1, max: 30, int: true, helperText: 'Customers see "30-35 min": the estimate plus this width. Default 5.' },
      { key: 'lowConfidenceExtraBandMinutes', label: 'Extra width when data is missing (minutes)', min: 0, max: 30, int: true, helperText: 'Added to the range when a fallback value was used (no live rider or road data). Default 5.' },
      { key: 'staleGpsThresholdSeconds', label: 'Ignore rider GPS older than (seconds)', min: 10, max: 3600, int: true, helperText: 'Older positions are not used for the rider-to-kitchen time. Default 180.' },
    ],
  },
  {
    title: 'Measured preparation time',
    description: 'When a dish has enough completed orders in the last 30 days, its measured time (PREPARING to READY) replaces the recipe preparation time.',
    fields: [
      { key: 'minSamples', label: 'Minimum orders before using measured time', min: 3, max: 500, int: true, helperText: 'Default 10.' },
      { key: 'measuredPrepMinFactor', label: 'Measured time: lowest multiple of the recipe time', min: 0.1, max: 1, step: 0.1, helperText: 'Measured time is never below recipe time x this. Default 0.5.' },
      { key: 'measuredPrepMaxFactor', label: 'Measured time: highest multiple of the recipe time', min: 1, max: 5, step: 0.1, helperText: 'Measured time is never above recipe time x this. Default 2.' },
    ],
  },
  {
    title: 'Fallback values',
    description: 'Used only when live data is missing; such estimates are marked low confidence and shown with a wider range.',
    fields: [
      { key: 'fallbackPrepMinutes', label: 'Preparation time (minutes)', min: 1, max: 90, int: true, helperText: 'When no dish has a preparation time. Default 9.' },
      { key: 'fallbackPrepMinMinutes', label: 'Preparation clamp: minimum (minutes)', min: 1, max: 60, int: true, helperText: 'Default 5.' },
      { key: 'fallbackPrepMaxMinutes', label: 'Preparation clamp: maximum (minutes)', min: 1, max: 120, int: true, helperText: 'Default 25.' },
      { key: 'fallbackQueueMinutesPerOrder', label: 'Queue: minutes per order ahead', min: 0, max: 15, step: 0.5, helperText: 'Default 2.' },
      { key: 'fallbackQueueCapMinutes', label: 'Queue: maximum (minutes)', min: 0, max: 120, int: true, helperText: 'Default 20.' },
      { key: 'fallbackRoadFactor', label: 'Road factor (road km per straight-line km)', min: 1, max: 3, step: 0.01, helperText: 'Only without a road route. Default 1.32.' },
      { key: 'fallbackSpeedKmh', label: 'Two-wheeler speed (km/h)', min: 5, max: 60, step: 0.5, helperText: 'Only without a road route. Default 23.' },
      { key: 'fallbackDispatchFreeRiderMinutes', label: 'Assignment time, free rider (minutes)', min: 0, max: 30, int: true, helperText: 'Default 1.' },
      { key: 'fallbackDispatchBusyMinutes', label: 'Assignment time, all riders busy (minutes)', min: 0, max: 30, int: true, helperText: 'Default 3.' },
      { key: 'fallbackDispatchNoRiderMinutes', label: 'Assignment time, no rider online (minutes)', min: 0, max: 30, int: true, helperText: 'Default 3.' },
      { key: 'fallbackRiderToKitchenFreeMinutes', label: 'Rider to kitchen, free rider without GPS (minutes)', min: 0, max: 60, int: true, helperText: 'Default 4.' },
      { key: 'fallbackRiderToKitchenBusyMinutes', label: 'Rider to kitchen, all riders busy (minutes)', min: 0, max: 60, int: true, helperText: 'Default 5.' },
      { key: 'fallbackRiderToKitchenNoRiderMinutes', label: 'Rider to kitchen, no rider online (minutes)', min: 0, max: 60, int: true, helperText: 'Default 7.' },
    ],
  },
];

export const DELIVERY_ETA_FIELDS = DELIVERY_ETA_GROUPS.flatMap((group) => group.fields);

/** Form strings from the server values. */
export function deliveryEtaToForm(values = {}) {
  return Object.fromEntries(DELIVERY_ETA_FIELDS.map((field) => [field.key, values[field.key] == null ? '' : String(values[field.key])]));
}

/** { errors: { key: message }, payload: { key: number } }. Empty fields are left unchanged (not sent). */
export function validateDeliveryEta(form = {}) {
  const errors = {};
  const payload = {};
  for (const field of DELIVERY_ETA_FIELDS) {
    const raw = String(form[field.key] ?? '').trim();
    if (raw === '') continue;
    const value = Number(raw);
    if (!Number.isFinite(value)) {
      errors[field.key] = 'Enter a number.';
    } else if (field.int && !Number.isInteger(value)) {
      errors[field.key] = 'Enter a whole number.';
    } else if (value < field.min || value > field.max) {
      errors[field.key] = `Between ${field.min} and ${field.max}.`;
    } else {
      payload[field.key] = value;
    }
  }
  const lo = payload.fallbackPrepMinMinutes;
  const hi = payload.fallbackPrepMaxMinutes;
  if (lo != null && hi != null && lo > hi) errors.fallbackPrepMaxMinutes = 'Must be at least the minimum.';
  return { errors, payload };
}
