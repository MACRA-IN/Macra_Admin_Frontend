import { useEffect } from 'react';

/**
 * Publishes the visible viewport as CSS variables on <html>:
 *   --vv-height  height the user can actually see (shrinks when the on-screen keyboard opens)
 *   --vv-top     offset of that area from the top of the layout viewport
 * iOS Safari keeps 100dvh at full height under the keyboard; modals and drawers size themselves
 * with these variables so their Save/Cancel buttons stay reachable while typing.
 */
export function useVisualViewportVars() {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return undefined;
    const vv = window.visualViewport;
    const root = document.documentElement;
    const update = () => {
      root.style.setProperty('--vv-height', `${Math.round(vv.height)}px`);
      root.style.setProperty('--vv-top', `${Math.round(vv.offsetTop)}px`);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);
}
