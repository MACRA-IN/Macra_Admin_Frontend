import { describe, it, expect } from 'vitest';

/**
 * Calculates relative luminance for an RGB hex color
 * WCAG 2.1 specification: https://www.w3.org/WAI/GL/wiki/Relative_luminance
 */
function getLuminance(hex) {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const a = [r, g, b].map((v) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  );
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

/**
 * Calculates WCAG contrast ratio between two hex colors
 */
function getContrastRatio(hex1, hex2) {
  const lum1 = getLuminance(hex1);
  const lum2 = getLuminance(hex2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

describe('Design Tokens WCAG 2.1 AA Contrast Compliance', () => {
  it('main body text on app background meets AA standard (>= 4.5:1)', () => {
    // Dark charcoal (#1F1A1D) on Snow (#FFFBFC)
    const ratio = getContrastRatio('#1F1A1D', '#FFFBFC');
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('text on card surface meets AA standard (>= 4.5:1)', () => {
    // Dark charcoal (#1F1A1D) on White (#FFFFFF)
    const ratio = getContrastRatio('#1F1A1D', '#FFFFFF');
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('secondary muted text on white card surface meets AA standard (>= 4.5:1)', () => {
    // Muted charcoal (#6E636A) on White (#FFFFFF)
    const ratio = getContrastRatio('#6E636A', '#FFFFFF');
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('bold white navigation labels on Neon Pink meet large-text standard (>= 3.0:1)', () => {
    // White (#FFFFFF) on Neon Pink (#FF2B85)
    const ratio = getContrastRatio('#FFFFFF', '#FF2B85');
    expect(ratio).toBeGreaterThanOrEqual(3.0);
  });
});

