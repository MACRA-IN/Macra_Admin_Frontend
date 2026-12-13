/**
 * Date and time formatting helpers in IST (Asia/Kolkata)
 */

/**
 * Format ISO date string into readable IST date/time
 * @param {string|Date} dateInput
 * @param {'full' | 'date' | 'time' | 'short'} [mode='full']
 * @returns {string}
 */
export function formatDate(dateInput, mode = 'full') {
  if (!dateInput) return '-';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '-';

  const timeZone = 'Asia/Kolkata';

  if (mode === 'date') {
    return date.toLocaleDateString('en-IN', {
      timeZone,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  if (mode === 'time') {
    return date.toLocaleTimeString('en-IN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  if (mode === 'short') {
    return date.toLocaleDateString('en-IN', {
      timeZone,
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  return date.toLocaleString('en-IN', {
    timeZone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(dateInput) {
  return formatDate(dateInput, 'full');
}

/**
 * Format relative time (e.g. "5m ago", "Just now", "2h ago")
 * @param {string|Date} dateInput
 * @returns {string}
 */
export function formatRelativeTime(dateInput) {
  if (!dateInput) return '-';
  const date = new Date(dateInput);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffSec < 30) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

/**
 * Check if a timestamp is stale beyond threshold seconds
 * @param {string|Date} dateInput
 * @param {number} [thresholdSeconds=180]
 * @returns {boolean}
 */
export function isStale(dateInput, thresholdSeconds = 180) {
  if (!dateInput) return true;
  const date = new Date(dateInput);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);
  return diffSec > thresholdSeconds;
}

