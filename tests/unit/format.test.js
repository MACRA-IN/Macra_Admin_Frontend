import { describe, it, expect } from 'vitest';
import { formatCurrency, formatNumber, formatPercent, formatPhone } from '../../src/utils/format';

describe('formatCurrency', () => {
  it('formats integer paise into INR rupee string', () => {
    expect(formatCurrency(34900)).toBe('₹349');
    expect(formatCurrency(24950)).toBe('₹249.50');
    expect(formatCurrency(0)).toBe('₹0');
  });

  it('handles invalid or NaN values gracefully', () => {
    expect(formatCurrency(null)).toBe('₹0');
    expect(formatCurrency(undefined)).toBe('₹0');
    expect(formatCurrency(NaN)).toBe('₹0');
  });
});

describe('formatNumber', () => {
  it('formats large numbers in Indian numbering system', () => {
    expect(formatNumber(125000)).toBe('1,25,000');
    expect(formatNumber(1000000)).toBe('10,00,000');
  });
});

describe('formatPercent', () => {
  it('formats percentage with sign', () => {
    expect(formatPercent(14.2)).toBe('+14.2%');
    expect(formatPercent(-3.5)).toBe('-3.5%');
  });
});

describe('formatPhone', () => {
  it('formats 10-digit phone with Indian country code', () => {
    expect(formatPhone('9876543210')).toBe('+91 98765 43210');
  });
});

