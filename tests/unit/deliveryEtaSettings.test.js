import { describe, expect, it } from 'vitest';
import { DELIVERY_ETA_FIELDS, deliveryEtaToForm, validateDeliveryEta } from '../../src/config/deliveryEtaSettings';

describe('Settings > Delivery time', () => {
  it('covers every backend deliveryEta knob once', () => {
    const keys = DELIVERY_ETA_FIELDS.map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toEqual(expect.arrayContaining([
      'extraItemMinutes', 'handoverMinutes', 'etaBandMinutes', 'minSamples', 'measuredPrepMinFactor', 'measuredPrepMaxFactor',
      'staleGpsThresholdSeconds', 'fallbackPrepMinutes', 'fallbackQueueMinutesPerOrder', 'fallbackRoadFactor', 'fallbackSpeedKmh',
    ]));
    expect(DELIVERY_ETA_FIELDS.every((f) => f.helperText)).toBe(true);
  });

  it('turns server values into form strings and back into numbers', () => {
    const form = deliveryEtaToForm({ handoverMinutes: 2, etaBandMinutes: 5 });
    expect(form.handoverMinutes).toBe('2');
    expect(validateDeliveryEta(form)).toEqual({ errors: {}, payload: { handoverMinutes: 2, etaBandMinutes: 5 } });
  });

  it('rejects out-of-range, non-integer and inverted clamp values', () => {
    const { errors } = validateDeliveryEta({ etaBandMinutes: '2.5', handoverMinutes: '99', fallbackPrepMinMinutes: '30', fallbackPrepMaxMinutes: '10' });
    expect(errors.etaBandMinutes).toBe('Enter a whole number.');
    expect(errors.handoverMinutes).toBe('Between 0 and 15.');
    expect(errors.fallbackPrepMaxMinutes).toBe('Must be at least the minimum.');
  });

  it('road distance factor: 0 turns it off, 1-3 allowed, anything between 0 and 1 refused', () => {
    expect(validateDeliveryEta({ maxRoadDistanceFactor: '0' }).payload).toEqual({ maxRoadDistanceFactor: 0 });
    expect(validateDeliveryEta({ maxRoadDistanceFactor: '1.5' }).payload).toEqual({ maxRoadDistanceFactor: 1.5 });
    const bad = validateDeliveryEta({ maxRoadDistanceFactor: '0.5' });
    expect(bad.errors.maxRoadDistanceFactor).toBe('Use 0 (off) or a value from 1 to 3.');
    expect(bad.payload).toEqual({});
    expect(validateDeliveryEta({ maxRoadDistanceFactor: '4' }).errors.maxRoadDistanceFactor).toBe('Between 0 and 3.');
  });
});
