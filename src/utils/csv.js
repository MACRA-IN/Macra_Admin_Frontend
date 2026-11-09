/**
 * Client-side CSV export utility with sanitization to prevent CSV formula injection
 */

/**
 * Sanitize cell value against CSV formula injection (=, +, -, @)
 * @param {*} value
 * @returns {string}
 */
function sanitizeCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // Neutralize formula triggers
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  // Escape quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Export rows to a downloaded CSV file
 * @param {string} filename - e.g. "macra-orders-report.csv"
 * @param {Array<Object>} rows
 * @param {Array<{ key: string, label: string }>} columns
 */
export function exportToCsv(filename, rows, columns) {
  if (!rows || !rows.length) return;

  const headerRow = columns.map(c => sanitizeCell(c.label)).join(',');
  const dataRows = rows.map(row => {
    return columns.map(c => sanitizeCell(row[c.key])).join(',');
  });

  const csvContent = [headerRow, ...dataRows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

