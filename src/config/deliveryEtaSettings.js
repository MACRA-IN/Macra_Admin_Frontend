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
    description: 'Delivery time = time to take the order + the longer of (preparation + queue) and (rider assignment + rider road time to the kitchen) + handover + road time to the customer. Road times come from Google with live traffic; straight-line guesses are never used.',
    fields: [
      { key: 'orderAcceptMinutes', label: 'Time to take the order (minutes)', min: 0, max: 15, step: 0.5, helperText: 'Added before preparation. Default 1.' },
      { key: 'fixedPrepMinutes', label: 'Preparation time for every order (minutes)', min: 0, max: 60, step: 0.5, helperText: 'Default 5. Set 0 to use each dish\'s preparation time (and measured time) instead.' },
      { key: 'extraItemMinutes', label: 'Extra minutes per additional dish', min: 0, max: 10, step: 0.5, helperText: 'Added for each distinct dish after the longest one. Default 1.' },
      { key: 'handoverMinutes', label: 'Handover at the door (minutes)', min: 0, max: 15, step: 0.5, helperText: 'Parking, lift, handing over the bag. Default 1.' },
      { key: 'etaBandMinutes', label: 'Range width (minutes)', min: 1, max: 30, int: true, helperText: 'Customers see "30-35 min": the estimate plus this width. Default 5.' },
      { key: 'lowConfidenceExtraBandMinutes', label: 'Extra width when data is missing (minutes)', min: 0, max: 30, int: true, helperText: 'Added to the range when a fallback value was used (no live rider or road data). Default 5.' },
      { key: 'staleGpsThresholdSeconds', label: 'Ignore rider GPS older than (seconds)', min: 10, max: 3600, int: true, helperText: 'Older positions are not used for the rider-to-kitchen time. Default 180.' },
    ],
  },
  {
    title: 'Delivery area by road',
    description: 'For kitchens with a delivery radius, an address inside the radius is still refused when the road distance is much longer (a river, highway or gated area in between). Uses the road route the delivery-time estimate already fetches; if no route is available the radius alone decides.',
    fields: [
      { key: 'maxRoadDistanceFactor', label: 'Maximum road distance (x the delivery radius)', min: 0, max: 3, step: 0.1, helperText: '1.5 = a 3 km radius accepts up to 4.5 km by road. 0 turns the road check off. Use 0 or a value from 1 to 3. Default 1.5.' },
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
      { key: 'fallbackQueueMinutesPerOrder', label: 'Queue: minutes per order ahead', min: 0, max: 15, step: 0.5, helperText: 'Used until the kitchen has enough measured data (the minimum-orders setting above): then its real minutes per order during busy periods are used. Default 2.' },
      { key: 'fallbackQueueCapMinutes', label: 'Queue: maximum (minutes)', min: 0, max: 120, int: true, helperText: 'Default 20.' },
      { key: 'fallbackRoadFactor', label: 'Road factor (road km per straight-line km)', min: 1, max: 3, step: 0.01, helperText: 'Not used for the customer estimate any more (road times only). Default 1.32.' },
      { key: 'fallbackSpeedKmh', label: 'Two-wheeler speed (km/h)', min: 5, max: 60, step: 0.5, helperText: 'Not used for the customer estimate any more (road times only). Default 23.' },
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
  // Road distance is never shorter than the straight line, so 0 < factor < 1 would refuse almost every address.
  const road = payload.maxRoadDistanceFactor;
  if (road != null && road !== 0 && road < 1) {
    errors.maxRoadDistanceFactor = 'Use 0 (off) or a value from 1 to 3.';
    delete payload.maxRoadDistanceFactor;
  }
  return { errors, payload };
}
