/**
 * Settings > Invoice: seller details printed on customer bills (macra-server InvoiceBusinessConfig,
 * GET/PUT /api/v1/admin/invoice-config). Formats mirror macra-server src/modules/invoices/gst.js;
 * the server validates again and is authoritative.
 *
 * Empty fields are simply not printed. Without a GSTIN bills are issued as "Bill of Supply"
 * (no GST). Without a legal name customers get a provisional copy. FSSAI missing never blocks orders.
 * Only legal name and FSSAI are marked "recommended".
 */

export const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const PAN_RE = /^[A-Z]{5}\d{4}[A-Z]$/;
export const FSSAI_RE = /^\d{14}$/;
export const CIN_RE = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
export const SAC_RE = /^\d{4,8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** @typedef {{ key: string, label: string, recommended?: boolean, code?: boolean, maxLength?: number, helperText?: string, multiline?: boolean }} InvoiceField */

/** @type {{ title: string, description: string, fields: InvoiceField[] }[]} */
export const INVOICE_FIELD_GROUPS = [
  {
    title: 'Seller',
    description: 'Printed at the top of every bill. Leave a field empty if you do not have it; it is then left off the bill.',
    fields: [
      { key: 'legalName', label: 'Legal name', recommended: true, maxLength: 200, helperText: 'For example JUNE LABS PRIVATE LIMITED. Without it, customers get a provisional copy.' },
      { key: 'brandName', label: 'Brand name', maxLength: 120, helperText: 'Shown in the bill header. Default MACRA.' },
      { key: 'registeredAddress', label: 'Registered office address', maxLength: 500 },
      { key: 'registeredState', label: 'Registered state', maxLength: 80, helperText: 'For example Telangana. Used for the state code and CGST/SGST vs IGST.' },
      { key: 'registeredPincode', label: 'Registered pincode', maxLength: 20 },
    ],
  },
  {
    title: 'Registrations',
    description: 'Checked for the right format before saving.',
    fields: [
      { key: 'fssaiNumber', label: 'FSSAI licence number', recommended: true, code: true, maxLength: 14, helperText: '14 digits. Required on food bills; orders are not blocked without it.' },
      { key: 'gstin', label: 'GSTIN', code: true, maxLength: 15, helperText: '15 characters, like 36ABCDE1234F1Z5. Empty: bills are issued as Bill of Supply, without GST.' },
      { key: 'pan', label: 'PAN', code: true, maxLength: 10, helperText: '10 characters, like ABCDE1234F.' },
      { key: 'cin', label: 'CIN', code: true, maxLength: 21, helperText: '21 characters, like U12345TG2024PTC123456.' },
      { key: 'sacCode', label: 'SAC code (restaurant service)', code: true, maxLength: 8, helperText: 'Default 996331. Confirm with your CA.' },
    ],
  },
  {
    title: 'Contact and signature',
    description: 'Optional. Printed only when filled in.',
    fields: [
      { key: 'supportEmail', label: 'Support email', maxLength: 160 },
      { key: 'supportPhone', label: 'Support phone', maxLength: 40 },
      { key: 'signatoryName', label: 'Authorised signatory name', maxLength: 120 },
      { key: 'signatoryTitle', label: 'Signatory title', maxLength: 120 },
      { key: 'declarationText', label: 'Footer declaration', maxLength: 1000, multiline: true },
    ],
  },
];

const FIELD_KEYS = INVOICE_FIELD_GROUPS.flatMap((g) => g.fields.map((f) => f.key));
const CODE_KEYS = new Set(INVOICE_FIELD_GROUPS.flatMap((g) => g.fields.filter((f) => f.code).map((f) => f.key)));

const FORMAT_CHECKS = {
  gstin: [GSTIN_RE, 'GSTIN must be 15 characters, like 36ABCDE1234F1Z5'],
  pan: [PAN_RE, 'PAN must be 10 characters, like ABCDE1234F'],
  fssaiNumber: [FSSAI_RE, 'FSSAI licence number must be 14 digits'],
  cin: [CIN_RE, 'CIN must be 21 characters, like U12345TG2024PTC123456'],
  sacCode: [SAC_RE, 'SAC code must be 4 to 8 digits'],
  supportEmail: [EMAIL_RE, 'Enter a valid email'],
};

/** Server business config -> form strings. */
export function invoiceConfigToForm(business = {}) {
  const form = {};
  for (const key of FIELD_KEYS) form[key] = business?.[key] == null ? '' : String(business[key]);
  if (!form.brandName) form.brandName = 'MACRA';
  if (!form.sacCode) form.sacCode = '996331';
  return form;
}

/**
 * Validates the form and builds the PUT body. Empty -> null (cleared). Codes are upper-cased
 * with spaces removed. Returns { errors, payload }.
 */
export function validateInvoiceConfig(form = {}) {
  const errors = {};
  const payload = {};
  for (const key of FIELD_KEYS) {
    let value = String(form[key] ?? '').trim();
    if (CODE_KEYS.has(key)) value = value.replace(/\s+/g, '').toUpperCase();
    if (value === '') {
      payload[key] = key === 'brandName' ? 'MACRA' : null;
      continue;
    }
    const check = FORMAT_CHECKS[key];
    if (check && !check[0].test(value)) errors[key] = check[1];
    payload[key] = value;
  }
  return { errors, payload };
}

/** Warnings shown above the form; the server sends them with GET/PUT. */
export function warningTone(level) {
  if (level === 'error') return { bg: '#FEF2F2', border: '#FECACA', color: '#991B1B' };
  if (level === 'warning') return { bg: '#FFFBEB', border: '#FDE68A', color: '#92400E' };
  return { bg: '#EFF6FF', border: '#BFDBFE', color: '#1E40AF' };
}
