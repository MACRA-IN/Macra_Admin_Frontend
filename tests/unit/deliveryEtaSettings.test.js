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
});
