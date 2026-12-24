import { useEffect } from 'react';

/**
 * Phones show every table inside `rootRef` as a stack of cards (see `.macra-card-table` in
 * global.css). For that, each body cell needs its column name; this copies the header text onto
 * the cells as `data-label` and keeps it current when rows re-render. Desktop is unaffected:
 * the attribute is only read by the phone styles.
 *
 * Opt a table out with `data-no-cards` on the table or any ancestor.
 */
export function useTableCardLabels(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof MutationObserver === 'undefined') return undefined;

    let frame = null;
    const label = () => {
      frame = null;
      root.querySelectorAll('table').forEach((table) => {
        if (table.closest('[data-no-cards]')) return;
        const headRow = table.tHead?.rows?.[table.tHead.rows.length - 1];
        if (!headRow) return;
        const heads = [];
        for (const th of headRow.cells) {
          const text = (th.innerText || th.textContent || '').trim();
          for (let i = 0; i < (th.colSpan || 1); i += 1) heads.push(text);
        }
        if (!table.classList.contains('macra-card-table')) table.classList.add('macra-card-table');
        for (const body of table.tBodies) {
          for (const row of body.rows) {
            let col = 0;
            for (const cell of row.cells) {
              const span = cell.colSpan || 1;
              const text = span > 1 ? '' : heads[col] || '';
              if (cell.getAttribute('data-label') !== text) cell.setAttribute('data-label', text);
              col += span;
            }
          }
        }
      });
    };
    const schedule = () => {
      if (frame == null) frame = requestAnimationFrame(label);
    };

    label();
    // Only child-list changes: setting data-label does not re-trigger the observer.
    const observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      if (frame != null) cancelAnimationFrame(frame);
    };
  }, [rootRef]);
}
