import { useState, useEffect } from 'react';

/**
 * Hook to debounce value changes (e.g. search inputs)
 * @template T
 * @param {T} value
 * @param {number} [delay=300] - Delay in milliseconds
 * @returns {T}
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

