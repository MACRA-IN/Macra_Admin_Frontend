import React, { useEffect, useRef, useState } from 'react';

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smoothly animates between verified numeric backend values (increases & decreases).
 * - Duration defaults to 600ms (ease-out cubic).
 * - Does not restart on unrelated re-renders; only animates when `value` changes.
 * - Immediately displays final value when prefers-reduced-motion is enabled.
 */
export function AnimatedNumber({ value, formatter = (n) => String(Math.round(n)), duration = 600 }) {
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [displayValue, setDisplayValue] = useState(numericValue);
  const currentRef = useRef(numericValue);
  const rafRef = useRef(null);

  useEffect(() => {
    const start = currentRef.current;
    const end = numericValue;
    if (start === end) return undefined;

    if (prefersReducedMotion() || duration <= 0) {
      currentRef.current = end;
      setDisplayValue(end);
      return undefined;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const step = (now) => {
      const elapsed = Math.max(0, (now || Date.now()) - startTime);
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = start + (end - start) * eased;
      currentRef.current = t >= 1 ? end : next;
      setDisplayValue(currentRef.current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [numericValue, duration]);

  return <>{formatter(displayValue)}</>;
}
