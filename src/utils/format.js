/**
 * Centralized formatting helpers for Macra Admin (Indian Locale & Currency)
 */

/**
 * Format integer paise into INR currency display
 * @param {number} [paise=0] - Amount in paise (1 INR = 100 paise)
 * @returns {string} e.g. "₹1,25,000" or "₹249.50"
 */
export function formatCurrency(paise = 0) {
  if (typeof paise !== 'number' || isNaN(paise)) return '₹0';
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

/**
 * Format number into Indian numbering system (e.g. 1,25,000)
 * @param {number} [num=0]
 * @returns {string}
 */
export function formatNumber(num = 0) {
  if (typeof num !== 'number' || isNaN(num)) return '0';
  return new Intl.NumberFormat('en-IN').format(num);
}

/**
 * Format percentage
 * @param {number} [value=0]
 * @param {number} [decimals=1]
 * @returns {string} e.g. "+14.2%"
 */
export function formatPercent(value = 0, decimals = 1) {
  if (typeof value !== 'number' || isNaN(value)) return '0%';
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${value.toFixed(decimals)}%`;
}

/**
 * Format phone number with Indian country code
 * @param {string} [phone='']
 * @returns {string}
 */
export function formatPhone(phone = '') {
  if (!phone) return '-';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
}

