import { describe, expect, it } from 'vitest';
import {
  INVOICE_FIELD_GROUPS,
  invoiceConfigToForm,
  validateInvoiceConfig,
  GSTIN_RE,
} from '../../src/config/invoiceSettings';

describe('Settings > Invoice', () => {
  it('only legal name and FSSAI are marked recommended; everything else is optional', () => {
    const recommended = INVOICE_FIELD_GROUPS.flatMap((g) => g.fields).filter((f) => f.recommended).map((f) => f.key);
    expect(recommended).toEqual(['legalName', 'fssaiNumber']);
  });

  it('empty fields are sent as null (left off the bill); brand and SAC keep defaults', () => {
    const { errors, payload } = validateInvoiceConfig(invoiceConfigToForm({}));
    expect(errors).toEqual({});
    expect(payload.legalName).toBe(null);
    expect(payload.gstin).toBe(null);
    expect(payload.brandName).toBe('MACRA');
    expect(payload.sacCode).toBe('996331');
  });

  it('normalises codes and checks GSTIN, PAN, FSSAI, CIN, SAC and email formats', () => {
    const ok = validateInvoiceConfig({
      legalName: 'JUNE LABS PRIVATE LIMITED',
      gstin: '36aaaaa0000a1z5',
      pan: 'aaaaa 0000a',
      fssaiNumber: '10000000000000',
      cin: 'u12345tg2024ptc123456',
      sacCode: '996331',
      supportEmail: 'support@example.com',
    });
    expect(ok.errors).toEqual({});
    expect(ok.payload.gstin).toBe('36AAAAA0000A1Z5');
    expect(ok.payload.pan).toBe('AAAAA0000A');
    expect(ok.payload.cin).toBe('U12345TG2024PTC123456');

    const bad = validateInvoiceConfig({ gstin: '36AAAAA0000A1X5', pan: 'ABC', fssaiNumber: '123', cin: 'X', sacCode: '99A', supportEmail: 'nope' });
    expect(Object.keys(bad.errors).sort()).toEqual(['cin', 'fssaiNumber', 'gstin', 'pan', 'sacCode', 'supportEmail']);
  });

  it('matches the server GSTIN pattern (macra-server invoices/gst.js)', () => {
    expect(GSTIN_RE.source).toBe('^\\d{2}[A-Z]{5}\\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$');
  });
});
